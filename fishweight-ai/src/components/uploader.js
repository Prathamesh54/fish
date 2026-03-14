/**
 * uploader.js
 * Handles file selection, drag-and-drop, preview rendering,
 * and base64 encoding of the selected image.
 */

const MAX_FILE_SIZE_MB = 4;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Initialises the upload zone with drag-drop and file input listeners.
 * Calls onFileReady(base64String, mimeType) when a valid file is loaded.
 *
 * @param {object} options
 * @param {HTMLElement} options.dropZone      - The upload zone element
 * @param {HTMLInputElement} options.fileInput - The hidden file input
 * @param {HTMLImageElement} options.previewImg - Image element for preview
 * @param {HTMLElement} options.previewWrap   - Wrapper shown/hidden around preview
 * @param {HTMLElement} options.fileInfo      - Element showing file name/size
 * @param {HTMLButtonElement} options.analyzeBtn - Analyze button to enable
 * @param {function} options.onFileReady      - Callback(base64, mimeType)
 * @param {function} options.onError          - Callback(errorMessage)
 */
export function initUploader({
  dropZone,
  fileInput,
  previewImg,
  previewWrap,
  fileInfo,
  analyzeBtn,
  onFileReady,
  onError,
}) {
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
  });

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  });

  function processFile(file) {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      onError('Please upload an image file — JPG, PNG, or WEBP only.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      onError(`Image too large. Please use an image under ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    const reader = new FileReader();

    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      const base64 = dataUrl.split(',')[1];
      const mimeType = file.type || 'image/jpeg';

      // Show preview
      previewImg.src = dataUrl;
      previewWrap.style.display = 'block';
      fileInfo.textContent = `${file.name} — ${(file.size / 1024).toFixed(0)} KB — ${mimeType}`;

      // Enable analyze button
      analyzeBtn.disabled = false;

      // Notify parent
      onFileReady(base64, mimeType);
    };

    reader.onerror = () => {
      onError('Failed to read the file. Please try another image.');
    };

    reader.readAsDataURL(file);
  }
}

/**
 * Resets the uploader UI to its initial empty state.
 */
export function resetUploader({ fileInput, previewImg, previewWrap, fileInfo, analyzeBtn }) {
  fileInput.value = '';
  previewImg.src = '';
  previewWrap.style.display = 'none';
  fileInfo.textContent = '';
  analyzeBtn.disabled = true;
}
