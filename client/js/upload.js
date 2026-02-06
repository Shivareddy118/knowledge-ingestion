const form = document.getElementById("uploadForm");

form.onsubmit = async (e) => {
  e.preventDefault();

  const data = new FormData(form);

  await fetch("/upload", {
    method: "POST",
    body: data
  });

  alert("PDF Uploaded Successfully");
};
