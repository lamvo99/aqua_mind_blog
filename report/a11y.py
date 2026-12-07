import json
p=r"C:\Users\lam72\.cache\opencode\browser-exports\d6c3a3a8596aeebbd11913b2c60176c9e074046a7c8ef91dc31016ccacad370b\5c9bc90e-d903-42f6-bd58-5c7cb7576239\0\lighthouse.json"
d=json.load(open(p,encoding="utf-8"))
for k in ["color-contrast","label-content-name-mismatch"]:
    print("==",k)
    for i in d["audits"][k].get("details",{}).get("items",[]):
        n=i.get("node",{})
        print(n.get("snippet"),"|",n.get("nodeLabel"),"|",n.get("explanation"))
