const url = process.argv[2]
const h = await (await fetch(url)).text()
const imgs = [...h.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0])
let empty = 0, missing = 0, nonempty = 0
for (const t of imgs) {
  if (/\balt\s*=\s*["'][^"']+["']/i.test(t)) nonempty++
  else if (/\balt\s*=\s*["']["']/i.test(t)) empty++
  else missing++
}
console.log("imgs", imgs.length, "nonempty", nonempty, "empty", empty, "missingAttr", missing)
const todo = h.match(/TODO.{0,160}/g)
console.log("TODO ctx", todo?.slice(0, 3))
const altless = imgs.filter((t) => /\balt\s*=\s*["']["']/i.test(t)).slice(0, 3)
console.log("empty alt examples", altless.map((t) => t.slice(0, 220)))
