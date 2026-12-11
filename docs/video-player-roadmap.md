# Roadmap ปรับปรุงระบบเล่นวิดีโอและคุณภาพภาพ

สถานะเอกสาร: **ข้อ 1 เปิด PR #49 และ local tests ผ่าน; รอ CI/review — ข้อ 2 ยังไม่เริ่ม**
วันที่จัดทำ: 2026-12-06  
ขอบเขต: Web player, HQ resolver, Cloudflare Worker streaming proxy, accessibility และการทดสอบ playback

## เป้าหมาย

1. ป้องกันไม่ให้การค้นหาคุณภาพสูง (HQ) เปลี่ยนไปเล่นคนละคลิป โดยเฉพาะโพสต์ X ที่มีหลายวิดีโอหรือมีวิดีโอในโพสต์อ้างอิง
2. ปรับคุณภาพภาพได้จาก rendition ที่มีอยู่จริงและยืนยันตัวตนของคลิปแล้ว โดยไม่สร้างหรือเดา URL rendition
3. ให้การเล่นต่อ, การ seek, error recovery, controls และ fullscreen ทำงานสอดคล้องบน browser/อุปกรณ์ที่รองรับ
4. เพิ่มหลักฐานจาก automated tests และการตรวจ playback จริง เพื่อไม่ถือว่า unit tests ผ่านเท่ากับยืนยันคุณภาพ/การเล่นบน production แล้ว

## หลักการและขอบเขต

- รักษา URL ต้นฉบับและโหมด “ต้นฉบับ” ไว้เป็น fallback ที่คาดเดาได้
- ห้ามประกอบ URL โดยแก้ตัวเลข resolution ใน path เอง; ใช้เฉพาะ URL ที่ resolver ต้นทางคืนมาและตรวจได้ว่าเป็น media เดียวกัน
- แยกการแก้ correctness, accessibility, quality selection และ test infrastructure เป็นการเปลี่ยนแปลงที่ review ได้ทีละส่วน
- รักษา security allowlist ของ Worker, CORS และ byte-range behavior; อย่าขยาย host allowlist โดยไม่มีเหตุผลและ tests
- การตรวจ external media ให้ใช้ sample ที่อนุญาตและบันทึกผลเฉพาะที่จำเป็น; อย่าทำให้ unit tests ปกติต้องพึ่งบริการภายนอก
- ทุกขั้นต้องทำบน branch/PR แยกตาม CONTRIBUTING.md, รัน `npm run check`, ตรวจ `git diff --check` และรอ CI กับ maintainer review ก่อน merge
- เอกสารนี้เป็นแผนเท่านั้น การเริ่มงานในข้อ 1 ต้องเป็นการตัดสินใจ/คำสั่งแยกต่างหาก

## ลำดับงาน

### ขั้นที่ 1 — แก้การจับคู่คลิปใน HQ resolver (P0, correctness)

**ปัญหาที่พบ:** resolver สามารถเลือก `lists[0]` เมื่อไม่พบ media ID ที่ร้องขอ และ cache ฝั่ง player ใช้ `postUrl` อย่างเดียว ทั้งที่โพสต์เดียวมีหลาย media ได้ จึงมีความเสี่ยงนำ URL ของคลิปอื่นมาใช้

**งานที่ต้องทำ:**
- เพิ่ม regression tests ก่อนแก้ production code: โพสต์มีหลาย media lists, media ID ที่ตรง/ไม่ตรง, และกรณี primary/quoted media
- เปลี่ยน resolver ให้คืน no-match เมื่อมี media ID แต่ไม่มี list ที่ยืนยันตรงกัน; ห้าม fallback ไปยัง list แรกในกรณีนี้
- เปลี่ยน cache key ให้ระบุตัวตนคลิป เช่น post ID + media ID หรือ original video URL ไม่ใช้ post URL เพียงอย่างเดียว
- ตรวจผลลัพธ์ HQ ก่อนนำไปใช้ และคง URL ต้นฉบับเมื่อไม่มี match, lookup ล้มเหลว หรือ timeout
- ตรวจ race ระหว่างเปิดคลิป/สลับคลิป/เปลี่ยน quality ว่าผล lookup เก่าจะไม่ทับคลิปปัจจุบัน

**เกณฑ์รับงาน:** tests แสดง RED ก่อนแก้และ GREEN หลังแก้; mismatched media ID ไม่ทำให้ URL เปลี่ยน; lookup ของสองคลิปใน post เดียวกันไม่ปะปน; mode Original ไม่เรียก HQ; `npm run check` และ CI ผ่าน

**Implementation PR:** [#49 — match HQ variants to the requested clip](https://github.com/aodxx/video-player-v2-/pull/49)

**ไม่รวม:** เปลี่ยนการเลือก bitrate/resolution หรือดึงข้อมูลจากบัญชี X เพิ่ม

### ขั้นที่ 2 — ทำให้การเลือกคุณภาพวัดและอธิบายได้ (P1, quality)

**งานที่ต้องทำ:**
- แยก logic เลือก rendition ออกจาก UI ให้ทดสอบได้ ทั้ง Auto, Original และ Max
- กำหนดกติกาเลือกจากข้อมูลที่เชื่อถือได้: media identity ก่อน แล้วพิจารณาขนาด/bitrate/codec เฉพาะ metadata ที่ provider ส่งมาจริง
- เมื่อมีเพียง URL path dimensions ให้ถือเป็นข้อมูลประมาณการ ไม่เรียกว่า resolution ที่ยืนยันแล้ว
- แสดงสถานะที่ไม่ทำให้เข้าใจผิด: ต้นฉบับ, HQ ที่ resolver เลือก, หรือ fallback; แสดงความละเอียดเฉพาะเมื่อมีข้อมูลรองรับ
- เพิ่ม tests สำหรับ dimension หาย, ขนาดเท่ากัน, rendition ต่ำกว่า, bitrate tie, URL ไม่ใช่ MP4 และ provider ส่งข้อมูลผิดรูปแบบ

**เกณฑ์รับงาน:** มี test ครอบคลุมเงื่อนไขการเลือก; Auto ไม่ลดคุณภาพโดยไม่มีเหตุผล; Max เลือกได้เฉพาะ rendition ที่ยืนยัน identity แล้ว; fallback กลับต้นฉบับเมื่อผิดพลาด; ไม่มี URL ที่ประกอบขึ้นเอง

**หมายเหตุ:** การเลือก rendition ความละเอียดเท่ากันแต่ bitrate สูงกว่าเป็น enhancement ที่ต้องมี bitrate/คุณสมบัติจากแหล่งจริง ไม่ใช่ข้อสรุปจากชื่อไฟล์

**งานที่เกี่ยวข้องอยู่แล้ว:** PR [#37 — prefer highest-resolution HQ video variant](https://github.com/aodxx/video-player-v2-/pull/37) ยังเปิดอยู่และแก้การจัดอันดับ rendition ใน Worker; ให้ตรวจสถานะและประสานกับ maintainer ก่อนเริ่มงานส่วน ranking/quality เพื่อหลีกเลี่ยง diff ซ้ำหรือ conflict

### ขั้นที่ 3 — แก้ accessibility และสถานะ controls (P1, usability)

**งานที่ต้องทำ:**
- แก้ auto-hide ให้ controls ที่มองไม่เห็นไม่อยู่ใน keyboard tab order และไม่รับ pointer/touch โดยไม่ตั้งใจ
- ถ้ามี focus อยู่ใน player controls ให้ไม่ซ่อน overlay จนกว่าจะย้าย focus ออก หรือจัดการ `inert`/focus restoration อย่างถูกต้อง
- ทำให้ playback error และ recovery controls ประกาศผ่าน `role="alert"` หรือ live region ที่เหมาะสม
- ตรวจ native fullscreen fallback ของ iOS และ synchronize label/state หรือซ่อน custom toggle เมื่อไม่สามารถติดตาม state ได้

**เกณฑ์รับงาน:** keyboard เดิน focus ได้เฉพาะ controls ที่มองเห็น/ใช้งานได้; error ถูกประกาศโดย screen reader; custom/native fullscreen state ไม่ขัดกันในการทดสอบ browser ที่รองรับ

### ขั้นที่ 4 — เพิ่ม tests สำหรับ Worker streaming contract (P1, reliability)

**งานที่ต้องทำ:**
- เพิ่ม table-driven tests สำหรับ Range แบบ closed/open/suffix, 206, 200 fallback, 416, HEAD, OPTIONS, upstream error/timeout และ redirect ที่อนุญาต/ปฏิเสธ
- ตรวจ response status, body และ headers ที่จำเป็น เช่น `Content-Range`, `Content-Length`, `Accept-Ranges`, `Content-Type`, CORS
- ตัดสินใจอย่างชัดเจนว่ารองรับ conditional resume หรือไม่; ถ้ารองรับ ให้ forward/test `If-Range` อย่างระมัดระวัง
- คง host allowlist และจำนวน redirect ที่จำกัด; ทดสอบว่า redirect ไป host อื่นไม่ถูกตาม

**เกณฑ์รับงาน:** กรณี boundary และ failure ทั้งหมดมี tests; `Range` ที่ valid ส่งต่อครบ; upstream error ไม่ถูกแปลงเป็น success; security tests เดิมยังผ่าน

### ขั้นที่ 5 — เพิ่ม browser playback integration และอุปกรณ์ smoke tests (P1, verification)

**งานที่ต้องทำ:**
- ประเมิน browser automation ที่เหมาะกับ repository โดยไม่เพิ่ม dependency หนักเกินจำเป็น
- ใช้ MP4 fixture สั้นที่อยู่ใน test environment หรือ test server ควบคุมเอง เพื่อทดสอบ play/pause, seek, metadata, source switch, error display, close/teardown และ proxy range
- ใช้ deferred promises/media-event stubs ตรวจ async race และการเปลี่ยนคลิปอย่างรวดเร็ว
- กำหนด manual smoke checklist สำหรับ Android Chrome/PWA และ iOS Safari: inline playback, fullscreen เข้า/ออก, กลับด้วยปุ่ม Back, orientation/background recovery และ network ช้า

**เกณฑ์รับงาน:** CI ครอบคลุม browser behavior สำคัญโดยไม่เรียกบริการ X จริง; มีบันทึกผล smoke test ของ browser/อุปกรณ์ที่ระบุ; external tests แยกจาก unit CI และไม่ทำให้ผล CI แกว่ง

### ขั้นที่ 6 — วัดคุณภาพ rendition จริงก่อนตัดสินใจปรับ catalogue (P2, evidence)

**งานที่ต้องทำ:**
- หลังขั้นที่ 1–2 ผ่าน เลือก sample ที่มีที่มาและได้รับอนุญาต ครอบคลุมคลิป portrait/landscape และโพสต์หลายคลิป
- บันทึก original URL กับ HQ URL, HTTP status, MIME, byte-range response, ขนาดภาพ/bitrate/frame rate จาก metadata ของ stream ที่ถอดรหัสได้ หากเครื่องมือทำได้
- เปรียบเทียบภาพตัวอย่างจากตำแหน่งเวลาเดียวกันโดยไม่เปลี่ยน source data; แยกกรณี HQ ล้มเหลว, เท่ากัน, ต่ำกว่า หรือดีขึ้น
- รายงานข้อจำกัดของ CDN/provider และไม่ใช้ path dimensions เป็นหลักฐานเดี่ยว

**เกณฑ์รับงาน:** มีผลทดสอบซ้ำได้และระบุ sample/method; สรุปชัดเจนว่า quality upgrade ใช้ได้กับกรณีใด; ไม่มีการแก้ข้อมูล catalogue จนกว่าจะมีหลักฐานและ review

### ขั้นที่ 7 — รวมผลและปล่อยอย่างควบคุม (P1, release)

**งานที่ต้องทำ:**
- แยก PR ตามกลุ่มงาน: HQ correctness, quality policy, accessibility, Worker tests/integration ตามความเหมาะสม
- รัน `npm run check`, tests ที่เกี่ยวข้อง, browser/device smoke checklist และ CI; ตรวจ diff, security, performance และ fallback
- ระบุใน PR ว่า Worker เปลี่ยนหรือไม่; Worker deployment แยกจาก GitHub Pages
- รอ maintainer approval และทำตามนโยบาย merge/deploy ของ repository
- หลัง merge ตรวจ Pages deployment และ playback flow ที่เปลี่ยน; ถ้า Worker เปลี่ยนให้ตรวจ Worker deployment/health แยกกัน; เตรียม revert plan

**เกณฑ์เสร็จ:** CI และ review ผ่าน, deployment ที่เกี่ยวข้องสำเร็จ, ทดสอบ live เฉพาะสิ่งที่ได้รับอนุญาตและบันทึกผล/ข้อจำกัดแล้ว

## ลำดับความสำคัญโดยย่อ

| ลำดับ | งาน | ความสำคัญ | การพึ่งพา |
|---|---|---|---|
| 1 | ป้องกัน HQ resolver/cache สลับผิดคลิป | P0 | ไม่มี |
| 2 | กำหนด/ทดสอบ policy เลือก rendition | P1 | ขั้น 1 |
| 3 | แก้ keyboard, error announcement และ fullscreen state | P1 | ไม่มี; ทำขนานกับขั้น 2 ได้ |
| 4 | ครอบคลุม Worker Range/error/security contract | P1 | ไม่มี; ทำขนานได้ |
| 5 | Browser integration และ Android/iOS smoke tests | P1 | ขั้น 1–4 ตาม scope |
| 6 | วัด rendition/ความคมชัดจริง | P2 | ขั้น 1–2 |
| 7 | PR, review, deploy และ post-deploy checks | Release gate | แต่ละขั้นที่เลือกทำ |

## เกณฑ์เริ่มขั้นที่ 1

เอกสารนี้ยังไม่อนุญาตหรือเริ่มแก้โค้ดในขั้นที่ 1 การเริ่มงานต้องแยก branch จาก `main` ล่าสุด, อ่านสถานะ PR/Issue ที่เกี่ยวข้อง, ทำ regression test ก่อน production code, และจำกัด diff ให้ตรงกับ HQ matching/cache ตาม CONTRIBUTING.md จากนั้นจึงรายงานผล RED/GREEN และรอ review ตามนโยบาย repository.
