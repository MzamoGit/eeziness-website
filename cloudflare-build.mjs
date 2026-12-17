import {rmSync,mkdirSync,copyFileSync,readFileSync,writeFileSync} from "node:fs";
import {dirname,join} from "node:path";
import {createHash} from "node:crypto";
import {renderEeziNotesInstall} from "./eezinotes/install-page.mjs";
const files=[
  "admin/traffic-dashboard.js",
  "admin/traffic.css",
  "admin/traffic.html",
  "eezi-design-system.css",
  "eezicomply/index.html",
  "eezicomply/sample-data-v2-1.js",
  "eezicomply/sample-data-v2-2.js",
  "eezicomply/sample-data-v2-3.js",
  "eezicomply/sample-data-v2-4.js",
  "eezicomply/sample.html",
  "eezifund/index.html",
  "index.html",
  "platform-executive.css",
  "privacy.html",
  "script.js",
  "site-enhancements.css",
  "styles.css",
  "terms.html",
  "traffic-config.js",
  "traffic.js",
  "video-links.css"
];
const out="cloudflare-dist";
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
for(const file of files){const dest=join(out,file);mkdirSync(dirname(dest),{recursive:true});copyFileSync(file,dest);}
const destinations={
  eezifinance:"https://eezifinance.mzamok.workers.dev/signup",
  eezifund:"https://eezifund-platform.mzamok.workers.dev/",
  eezicomply:"https://eezicomply.mzamok.workers.dev/",
  eezinpo:"https://eezinpo-pilot.mzamok.workers.dev/",
  eezinotes:"https://eezinotes-pilot.mzamok.workers.dev/"
};
const installs={
  eezifinance:"https://eezifinance.mzamok.workers.dev/install.html",
  eezifund:"https://eezifund-platform.mzamok.workers.dev/install.html",
  eezicomply:"https://eezicomply.mzamok.workers.dev/install.html",
  eezinpo:"https://eezinpo-pilot.mzamok.workers.dev/install.html"
};
mkdirSync(join(out,"install/eezinotes"),{recursive:true});
const notesRelease=JSON.parse(readFileSync("eezinotes/android-release.json","utf8"));
const notesInstallPage=renderEeziNotesInstall(notesRelease);
if(notesRelease.status==="released"){
  const file="downloads/EeziNotes-"+notesRelease.version+".apk";
  if(notesRelease.url!=="https://www.eeziness.co.za/"+file)throw new Error("EeziNotes release URL/version mismatch");
  const bytes=readFileSync(file);
  if(createHash("sha256").update(bytes).digest("hex")!==notesRelease.sha256)throw new Error("EeziNotes APK checksum mismatch");
  mkdirSync(join(out,"downloads"),{recursive:true});
  copyFileSync(file,join(out,file));
}
writeFileSync(join(out,"install/eezinotes/index.html"),notesInstallPage);
const redirects=[];
for(const [key,target] of Object.entries(destinations)){
  redirects.push("/"+key+" "+target+" 302","/"+key+"/ "+target+" 302");
}
for(const [key,target] of Object.entries(installs))redirects.push("/install/"+key+" "+target+" 302");
const unavailable=["eezibid","eezidebt","eezirisk","seanda"];
for(const key of unavailable)redirects.push("/"+key+" /#contact 302","/"+key+"/ /#contact 302","/install/"+key+" /#contact 302");
for(const file of files.filter(x=>x.endsWith(".html"))){
  const path=join(out,file);let html=readFileSync(path,"utf8");
  for(const key of unavailable)html=html.replaceAll('href="/'+key+'"','href="/#contact"');
  if(file==="index.html")html=html.replace(/(<a class="card-link" href="\/#contact">)Open (EeziBid|EeziDebt)(.*?<\/a>)/g,"$1Request access to $2$3");
  writeFileSync(path,html);
}
writeFileSync(join(out,"_redirects"),redirects.join("\n")+"\n");
writeFileSync(join(out,"_headers"),"/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/\n  Cache-Control: no-store, max-age=0, must-revalidate\n/admin/*\n  Cache-Control: no-store\n");
console.log("Prepared "+files.length+" public files and product redirects.");
