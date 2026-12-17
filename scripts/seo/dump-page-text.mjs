const paths = process.argv.slice(2)
for (const p of paths) {
  const url = p.startsWith("http") ? p : `https://www.aquamind.life${p}`
  const h = await (await fetch(url)).text()
  const main = h.match(/<main[\s\S]*?<\/main>/i)?.[0] || h
  const text = main.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim()
  console.log("\n===", p, "words", text.split(/\s+/).length)
  console.log(text.slice(0, 1800))
}
