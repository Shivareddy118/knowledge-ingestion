async function search() {
  const q = document.getElementById("query").value;

  const res = await fetch(`/search?q=${q}`);
  const data = await res.json();

  document.getElementById("result").innerText =
    JSON.stringify(data, null, 2);
}
