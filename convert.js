// Lấy các phần tử DOM
const imageUpload = document.getElementById('image-upload');
const formatSelect = document.getElementById('format-select');
const convertBtn = document.getElementById('convert-btn');
const imagePreview = document.getElementById('image-preview');
const previewArea = document.getElementById('preview-area');
const previewText = document.getElementById('preview-text');
const resultArea = document.getElementById('result-area');
const downloadLink = document.getElementById('download-link');
const errorMessage = document.getElementById('error-message');

let originalFile = null;
let originalFileName = '';

// Xử lý khi người dùng chọn một tệp ảnh
imageUpload.addEventListener('change', (event) => {
    const files = event.target.files;
    if (files && files[0]) {
        originalFile = files[0];
        originalFileName = originalFile.name.split('.').slice(0, -1).join('.'); // Lấy tên tệp không có phần mở rộng

        // Kiểm tra loại tệp có phải là ảnh không
        if (!originalFile.type.startsWith('image/')) {
            showError('Vui lòng chọn một tệp ảnh hợp lệ.');
            resetApp();
            return;
        }
        
        hideError();

        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            previewText.classList.add('hidden');
            imagePreview.classList.remove('hidden');
            previewArea.classList.remove('hidden');
            convertBtn.disabled = false;
            resultArea.classList.add('hidden');
        };
        reader.readAsDataURL(originalFile);
    } else {
        resetApp();
    }
});

// Xử lý khi nhấn nút chuyển đổi
convertBtn.addEventListener('click', () => {
    if (!originalFile) {
        showError('Vui lòng chọn một ảnh trước khi chuyển đổi.');
        return;
    }

    // Vô hiệu hóa nút để tránh nhấp nhiều lần
    convertBtn.disabled = true;
    convertBtn.textContent = 'Đang xử lý...';
    hideError();

    const selectedFormat = formatSelect.value;
    const mimeType = `image/${selectedFormat}`;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                
                // Đối với các định dạng không hỗ trợ độ trong suốt (như JPEG), tô nền trắng
                if (selectedFormat === 'jpeg' || selectedFormat === 'bmp') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                
                ctx.drawImage(img, 0, 0);

                // Chuyển đổi canvas sang data URL với định dạng đã chọn
                const dataUrl = canvas.toDataURL(mimeType, 1.0); // 1.0 là chất lượng cao nhất cho JPEG/WEBP

                // Cập nhật link tải xuống
                downloadLink.href = dataUrl;
                downloadLink.download = `${originalFileName}.${selectedFormat}`;

                // Hiển thị kết quả
                resultArea.classList.remove('hidden');
            } catch (error) {
                console.error('Lỗi chuyển đổi:', error);
                showError('Đã xảy ra lỗi trong quá trình chuyển đổi. Vui lòng thử lại.');
            } finally {
                // Kích hoạt lại nút
                convertBtn.disabled = false;
                convertBtn.textContent = 'Chuyển đổi và Tải xuống';
            }
        };
        img.onerror = () => {
            showError('Không thể tải tệp ảnh. Tệp có thể bị hỏng.');
            convertBtn.disabled = false;
            convertBtn.textContent = 'Chuyển đổi và Tải xuống';
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(originalFile);
});

// Hàm hiển thị thông báo lỗi
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

// Hàm ẩn thông báo lỗi
function hideError() {
    errorMessage.classList.add('hidden');
}

// Hàm reset trạng thái ứng dụng
function resetApp() {
    originalFile = null;
    originalFileName = '';
    imageUpload.value = ''; // Xóa tệp đã chọn khỏi input
    previewArea.classList.add('hidden');
    imagePreview.src = '#';
    imagePreview.classList.add('hidden');
    previewText.classList.remove('hidden');
    convertBtn.disabled = true;
    resultArea.classList.add('hidden');
}