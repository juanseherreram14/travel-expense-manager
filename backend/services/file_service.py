import mimetypes
from pathlib import Path
from uuid import uuid4

from werkzeug.utils import secure_filename


SUPPORTED_IMAGE_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "bmp", "tif", "tiff"}
SUPPORTED_TEXT_EXTENSIONS = {"txt", "csv", "json", "xml", "html", "htm"}
SUPPORTED_DOCUMENT_EXTENSIONS = {"pdf"} | SUPPORTED_TEXT_EXTENSIONS
ALLOWED_EXTENSIONS = SUPPORTED_IMAGE_EXTENSIONS | SUPPORTED_DOCUMENT_EXTENSIONS

CONTENT_TYPE_EXTENSION_MAP = {
    "application/pdf": "pdf",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
    "image/bmp": "bmp",
    "image/tiff": "tiff",
    "text/plain": "txt",
    "text/csv": "csv",
    "application/json": "json",
    "text/json": "json",
    "application/xml": "xml",
    "text/xml": "xml",
    "text/html": "html",
}

NORMALIZED_EXTENSIONS = {
    "jpeg": "jpg",
    "tif": "tiff",
    "htm": "html",
}


def detect_file_type(filename, content_type=None):
    extension = None
    if filename and "." in filename:
        extension = filename.rsplit(".", 1)[1].lower()

    if extension:
        extension = NORMALIZED_EXTENSIONS.get(extension, extension)
        if extension in ALLOWED_EXTENSIONS:
            return extension

    normalized_content_type = (content_type or "").split(";")[0].strip().lower()
    if normalized_content_type in CONTENT_TYPE_EXTENSION_MAP:
        return CONTENT_TYPE_EXTENSION_MAP[normalized_content_type]

    guessed_extension = mimetypes.guess_extension(normalized_content_type or "")
    if guessed_extension:
        guessed_extension = guessed_extension.lstrip(".").lower()
        guessed_extension = NORMALIZED_EXTENSIONS.get(guessed_extension, guessed_extension)
        if guessed_extension in ALLOWED_EXTENSIONS:
            return guessed_extension

    return None


def allowed_file(filename, content_type=None):
    return detect_file_type(filename, content_type) is not None


def save_upload(file_storage, upload_folder, file_type):
    safe_name = secure_filename(file_storage.filename or "upload")
    if "." not in safe_name:
        safe_name = f"{safe_name}.{file_type}"
    stored_name = f"{uuid4().hex}_{safe_name}"
    destination = Path(upload_folder) / stored_name
    file_storage.save(destination)
    return destination
