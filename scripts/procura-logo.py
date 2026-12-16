import re,sys,subprocess
from urllib.parse import urljoin
for u in sys.argv[1:]:
    r=subprocess.run(["curl","-sL","-m","15","-A","Mozilla/5.0","-w","\n@@%{http_code} %{url_effective}","https://"+u],capture_output=True)
    h=r.stdout.decode("utf8","ignore"); corpo,_,fim=h.rpartition("\n@@")
    t=re.search(r"<title[^>]*>(.*?)</title>",corpo,re.S|re.I); d=re.search(r'name="description"[^>]*content="([^"]*)',corpo)
    base=fim.split(" ",1)[-1]
    print("##",u,fim,"|",(t.group(1).strip()[:90] if t else "-"),"|",(d.group(1)[:140] if d else ""))
    c=set()
    for m in re.findall(r'''(?:src|href|content|data-src)=["']([^"']+\.(?:svg|png|webp|jpe?g)[^"']*)["']''',corpo,re.I):
        if re.search("logo|marca|brand",m,re.I): c.add(urljoin(base,m))
    for x in list(c)[:7]: print("   ",x[:230])
    for m in re.findall(r"S[ãa]o Jos[ée][^<]{0,60}|Palho[çc]a[^<]{0,40}",corpo)[:2]: print("    >",m.strip())
