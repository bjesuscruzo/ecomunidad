document.addEventListener("DOMContentLoaded", function () {

    const fileInput = document.getElementById("file-upload");
    const preview = document.getElementById("preview");

    fileInput.addEventListener("change", function () {
        const file = fileInput.files[0];

        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (e) {
            preview.src = e.target.result;
        };

        reader.readAsDataURL(file);
    });

});
