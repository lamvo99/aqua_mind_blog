const url = process.argv[2]
const h = await (await fetch(url)).text()
const text = h.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase()
let i = -1
const hits = []
while ((i = text.indexOf("todo", i + 1)) >= 0) hits.push(text.slice(Math.max(0, i - 60), i + 80))
console.log(hits.slice(0, 6))
