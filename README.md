# StockMeta – AI Stock Metadata Generator (PWA)

Adobe Stock, Shutterstock, Freepik, Vecteezy, Depositphotos, 123RF, Dreamstime-এর জন্য SEO-অপ্টিমাইজড title, keyword, description ও category বানায় Google Gemini দিয়ে। কোনো সার্ভার লাগে না, সব কিছু ব্রাউজারে চলে।

## GitHub Pages-এ চালু করা

1. `sobujraj50-sys/stockmeta` রিপোতে এই ফোল্ডারের সব ফাইল আপলোড করুন (`index.html` রিপোর রুটে থাকতে হবে, `icons` ফোল্ডারসহ)।
2. রিপো → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main`, ফোল্ডার: `/ (root)` → Save।
3. ১–২ মিনিট পর লিংক খুলুন: `https://sobujraj50-sys.github.io/stockmeta/`
4. Chrome-এ ঠিকানার পাশে বা উপরের **Install** বাটনে ইনস্টল করুন। মোবাইলে মেনু → "Add to Home screen"।

## প্রথমবার ব্যবহার

1. https://aistudio.google.com/apikey থেকে ফ্রি Gemini API key নিন।
2. অ্যাপে **API Key** বাটন → key পেস্ট → **Key টেস্ট করুন** (এতে আপনার key-তে যে মডেলগুলো চলে সেগুলোর তালিকাও লোড হয়)।
3. ছবি/ভেক্টর/ভিডিও দিন → **Process All** → দরকার হলে এডিট → **CSV** বা **ZIP** ডাউনলোড।

## আপডেট দেওয়ার নিয়ম

কোড বদলালে `sw.js`-এর `VERSION` (যেমন `stockmeta-v1.0.1`) বাড়িয়ে দিন, তাহলে ইনস্টল করা অ্যাপগুলো নতুন ভার্সন পাবে।

## জানা সীমাবদ্ধতা

- নতুন metadata বানাতে ইন্টারনেট লাগে। অফলাইনে অ্যাপ খোলে আর আগের কাজ দেখা যায়।
- ভেক্টরের জন্য JPG/PNG প্রিভিউ দিন। Format থেকে EPS/AI/SVG বাছলে CSV-তে ফাইলনেম সেই এক্সটেনশনে যাবে।
- ভিডিও ব্রাউজার যেটা চালাতে পারে সেটাই পড়া যাবে (MP4/H.264 সবচেয়ে নিরাপদ)।
- CSV কলামগুলো প্রতিটা সাইটের পাবলিক টেমপ্লেট অনুযায়ী বানানো। বড় ব্যাচ আপলোডের আগে প্রতিটা সাইটে একবার ছোট টেস্ট দিয়ে মিলিয়ে নিন, কারণ সাইটগুলো মাঝে মাঝে টেমপ্লেট বদলায়।
- SEO ফাইলনেম চালু করলে আসল ফাইলগুলোরও নাম বদলাতে হবে। "রিনেম করা ফাইলসহ" টিক দিয়ে ZIP নিলে রিনেম করা কপি পেয়ে যাবেন।

## ফাইল

- `index.html`: পেজের গঠন
- `styles.css`: ডিজাইন (ডার্ক/লাইট থিম)
- `app.js`: সব লজিক (Gemini কল, keyword ক্লিনিং, SEO score, CSV/ZIP, ইতিহাস)
- `manifest.webmanifest`, `sw.js`, `icons/`: PWA (ইনস্টল ও অফলাইন)
