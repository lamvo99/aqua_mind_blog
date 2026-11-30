const urls = [
  "https://www.aquamind.life/plants/plant-java-fern-windelov",
  "https://www.aquamind.life/plants/java-fern-windelov",
  "https://www.aquamind.life/invertebrates/neritina-natalensis",
  "https://www.aquamind.life/invertebrates/vittina-natalensis",
  "https://www.aquamind.life/posts/Slug%20neocaridina-shrimp-reproduction-cycle",
  "https://www.aquamind.life/equipment/co-cylinder",
]
for (const url of urls) {
  const r = await fetch(url, { redirect: "manual" })
  console.log(r.status, url, "->", r.headers.get("location") || "")
}
