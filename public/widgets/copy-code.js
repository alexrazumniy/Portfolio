// кнопки «Скопіювати» на сторінці-прикладі; окремим файлом, бо політика безпеки (_headers) не пускає код усередині HTML
document.querySelectorAll("button").forEach(function (b) {
  b.addEventListener("click", function () {
    var pre = b.previousElementSibling;
    var done = function () { b.textContent = "Скопійовано"; setTimeout(function () { b.textContent = "Скопіювати"; }, 2000); };
    var select = function () { getSelection().selectAllChildren(pre); };
    if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, select);
    else select();
  });
});
