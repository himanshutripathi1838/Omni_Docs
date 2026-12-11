from pathlib import Path
import shutil
import time

import fitz
from PIL import Image


MAX_RASTER_SECONDS = 25.0


def _compression_metadata(original_path: Path, output_path: Path) -> dict:
    original_size = original_path.stat().st_size
    output_size = output_path.stat().st_size if output_path.exists() else 0
    if output_size == 0:
        raise ValueError("Compressed output is blank.")
    reduction = ((original_size - output_size) / original_size * 100) if original_size else 0
    return {
        "original_size": original_size,
        "output_size": output_size,
        "compressed_size": output_size,
        "reduction_percent": round(reduction, 2),
    }


def _target_metadata(metadata: dict, target_size_bytes: int | None) -> dict:
    if not target_size_bytes:
        return metadata
    metadata["target_size"] = target_size_bytes
    metadata["target_achieved"] = metadata["output_size"] <= target_size_bytes
    return metadata


def _save_in_place_pdf(
    input_path: Path,
    output_path: Path,
    dpi_threshold: int | None = None,
    dpi_target: int | None = None,
    quality: int | None = None,
) -> int:
    with fitz.open(input_path) as document:
        if dpi_threshold and dpi_target and quality:
            try:
                document.rewrite_images(
                    dpi_threshold=dpi_threshold,
                    dpi_target=dpi_target,
                    quality=quality,
                )
            except Exception:
                pass
        document.save(output_path, garbage=3, deflate=True, use_objstms=True)
    return output_path.stat().st_size if output_path.exists() else 0


def _save_raster_pdf(input_path: Path, output_path: Path, quality: int, scale: float, deadline: float) -> int:
    compressed = fitz.open()
    try:
        with fitz.open(input_path) as source:
            matrix = fitz.Matrix(scale, scale)
            for page_index, page in enumerate(source, start=1):
                if time.monotonic() > deadline:
                    return 0
                pixmap = page.get_pixmap(matrix=matrix, alpha=False)
                image_bytes = pixmap.tobytes(output="jpeg", jpg_quality=quality)
                del pixmap
                target_page = compressed.new_page(width=page.rect.width, height=page.rect.height)
                target_page.insert_image(target_page.rect, stream=image_bytes)
                del image_bytes
                if page_index % 15 == 0:
                    fitz.TOOLS.store_shrink(100)
        compressed.save(output_path, garbage=2, deflate=True, use_objstms=True)
    finally:
        compressed.close()
    return output_path.stat().st_size if output_path.exists() else 0


def pdf_compress(input_path: Path, output_path: Path, target_size_bytes: int | None = None) -> tuple[Path, dict]:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with fitz.open(input_path) as document:
        if document.needs_pass:
            raise ValueError("This PDF is password-protected and cannot be compressed.")
        page_count = document.page_count
        if page_count == 0:
            raise ValueError("No pages were found in the PDF.")

    original_size = input_path.stat().st_size
    temp_candidates: list[Path] = []
    best_path: Path | None = None
    best_size = original_size

    def try_candidate(candidate_path: Path, candidate_size: int) -> None:
        nonlocal best_path, best_size
        if candidate_size > 0 and candidate_size < best_size:
            best_path = candidate_path
            best_size = candidate_size

    try:
        if target_size_bytes and original_size <= target_size_bytes:
            fast_path = output_path.with_name(f"{output_path.stem}_cand_fast{output_path.suffix}")
            temp_candidates.append(fast_path)
            try_candidate(
                fast_path,
                _save_in_place_pdf(input_path, fast_path, dpi_threshold=150, dpi_target=100, quality=72),
            )
        elif not target_size_bytes:
            balanced_path = output_path.with_name(f"{output_path.stem}_cand_balanced{output_path.suffix}")
            temp_candidates.append(balanced_path)
            try_candidate(
                balanced_path,
                _save_in_place_pdf(input_path, balanced_path, dpi_threshold=150, dpi_target=100, quality=72),
            )
        else:
            strong_path = output_path.with_name(f"{output_path.stem}_cand_strong{output_path.suffix}")
            temp_candidates.append(strong_path)
            try_candidate(
                strong_path,
                _save_in_place_pdf(input_path, strong_path, dpi_threshold=96, dpi_target=72, quality=48),
            )

        if target_size_bytes and best_size > target_size_bytes:
            bytes_per_page = target_size_bytes / max(1, page_count)
            if page_count <= 20:
                attempts = [(68, 1.1), (45, 0.9), (32, 0.72)]
            elif page_count <= 60:
                attempts = [(50, 0.85), (34, 0.68)]
            elif bytes_per_page >= 8000:
                attempts = [(36, 0.65)]
            else:
                attempts = []

            deadline = time.monotonic() + MAX_RASTER_SECONDS
            for index, (quality, scale) in enumerate(attempts, start=1):
                if time.monotonic() >= deadline:
                    break
                candidate = output_path.with_name(f"{output_path.stem}_cand_raster_{index}{output_path.suffix}")
                temp_candidates.append(candidate)
                candidate_size = _save_raster_pdf(input_path, candidate, quality=quality, scale=scale, deadline=deadline)
                if candidate_size == 0:
                    break
                try_candidate(candidate, candidate_size)
                if candidate_size <= target_size_bytes:
                    break

        output_path.unlink(missing_ok=True)
        if best_path and best_path.exists():
            best_path.replace(output_path)
        else:
            shutil.copyfile(input_path, output_path)
    finally:
        for candidate in temp_candidates:
            if candidate != output_path:
                candidate.unlink(missing_ok=True)

    return output_path, _target_metadata(_compression_metadata(input_path, output_path), target_size_bytes)


def image_compress(
    input_path: Path,
    output_path: Path,
    quality: int = 72,
    max_dimension: int | None = None,
    target_size_bytes: int | None = None,
) -> tuple[Path, dict]:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    if input_path.suffix.lower() in {".heic", ".heif"}:
        try:
            from pillow_heif import register_heif_opener
        except ImportError as exc:
            raise ValueError("Install pillow-heif to compress HEIC images.") from exc
        register_heif_opener()

    with Image.open(input_path) as image:
        if max_dimension:
            image.thumbnail((max_dimension, max_dimension))

        suffix = output_path.suffix.lower()
        attempts = [quality]
        if target_size_bytes:
            attempts = [92, 82, 72, 62, 52, 42, 34, 28]
        for attempt_quality in attempts:
            if suffix == ".webp":
                image.save(output_path, "WEBP", quality=attempt_quality, method=6)
            else:
                image.convert("RGB").save(output_path, "JPEG", quality=attempt_quality, optimize=True)
            if not target_size_bytes or output_path.stat().st_size <= target_size_bytes:
                break

    return output_path, _target_metadata(_compression_metadata(input_path, output_path), target_size_bytes)
