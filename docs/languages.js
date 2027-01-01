// English is read from index.html. Each row adds Traditional Chinese and Korean.
const translations = [
  ['.tabs a:first-child','作品集','포트폴리오'],
  ['.tabs a[href="#classes"]','課程','클래스'],
  ['header p','舞者 | 編舞家 | 肢體指導','댄서 | 안무가 | 무브먼트 코치'],
  ['#about','關於 Kai','Kai 소개'],
  ['.bio p:first-child','Kai Chang 是來自台灣的專業舞者與編舞家。2019 年，他移居洛杉磯，發展舞蹈事業。','Kai Chang은 대만 출신의 전문 댄서이자 안무가입니다. 2019년 로스앤젤레스로 이주해 댄서로서의 활동을 이어가고 있습니다.'],
  ['.bio p:nth-child(2)','他曾與 Bobby Newberry、JoJo Gomez、Haley Messick、Dolores Ninja、Eric Sanchez 和 Marie Poppins 等舞蹈界名人合作，並接受過 Heels、Jazz Funk、Vogue、Hip-Hop 和 Waacking 等多種舞風的訓練。','Bobby Newberry, JoJo Gomez, Haley Messick, Dolores Ninja, Eric Sanchez, Marie Poppins 등과 함께 작업했으며 힐댄스, 재즈 펑크, 보깅, 힙합, 왁킹 등 다양한 장르를 익혔습니다.'],
  ['.bio p:last-child','Kai 以獨特的編舞風格聞名，曾在國際知名的 Millennium Dance Complex 授課，並於洛杉磯和台北舉辦多場工作坊。他也擔任模特兒與肢體指導，合作對象包括洛杉磯時裝週（LAFW）、Vogue Italia 和 Levi’s。','독창적인 안무로 알려진 Kai는 세계적인 댄스 스튜디오 Millennium Dance Complex에서 수업을 진행하고 로스앤젤레스와 타이베이에서 여러 차례 워크숍을 열었습니다. 모델과 무브먼트 코치로도 활동하며 로스앤젤레스 패션 위크(LAFW), Vogue Italia, Levi’s와 함께했습니다.'],
  ['#videos','KAI CHANG 編舞作品','KAI CHANG 안무'],
  ['#portfolio','形象照','프로필 사진'],
  ['.gallery h2','演出照片','갤러리'],
  ['.gallery span','演唱會、秀場、舞台演出、影像作品','콘서트, 쇼, 공연, 영상'],
  ['.campaign h2','Levi’s 台灣形象廣告','Levi’s 대만 캠페인'],
  ['.campaign span','肢體指導','무브먼트 코치'],
  ['#contact','聯絡我','문의하기'],
  ['label:first-child span','姓名 *','이름 *'],
  ['label:nth-child(2) span','電子郵件 *','이메일 주소 *'],
  ['label:nth-child(3) span','訊息 *','메시지 *'],
  ['input:not([type])','請輸入姓名','이름을 입력하세요','placeholder'],
  ['input[type=email]','請輸入電子郵件','이메일 주소를 입력하세요','placeholder'],
  ['form textarea','請輸入訊息','메시지를 입력하세요','placeholder'],
  ['form button','送出','보내기'],
  ['footer a','↑ 回到頂端','↑ 맨 위로'],
  ['#draft p','訊息尚未送出。請複製草稿，透過 Instagram 私訊 Kai。','아직 전송되지 않았습니다. 작성한 내용을 복사해 Instagram에서 Kai에게 보내 주세요.'],
  ['#draft a','開啟 Instagram ↗','Instagram 열기 ↗'],
  ['#draft button','關閉','닫기','aria-label'],
  ['#draft textarea','訊息草稿','메시지 초안','aria-label'],
  ['.tabs','主選單','메인 메뉴','aria-label'],
  ['.languages select','語言','언어','aria-label'],
  ['.signup iframe','Kai Chang 台北課程報名','Kai Chang 타이베이 클래스 신청','title']
].map(([selector,zh,ko,attr]) => {
  const el = document.querySelector(selector)
  const en = attr ? el.getAttribute(attr) : el.textContent
  return {el,attr,en,'zh-Hant':zh,ko}
})
const languageMenu = document.querySelector('.languages select')
const choices = document.querySelectorAll('.languages button')
function setLanguage(lang) {
  if (!['en','zh-Hant','ko'].includes(lang)) lang = 'en'
  document.documentElement.lang = lang
  for (const item of translations) {
    if (item.attr) item.el.setAttribute(item.attr,item[lang])
    else item.el.textContent = item[lang]
  }
  languageMenu.value = lang
  choices.forEach(button => button.setAttribute('aria-pressed',button.lang === lang))
  try { localStorage.setItem('kai-language',lang) } catch {}
}
choices.forEach(button => button.onclick = () => setLanguage(button.lang))
languageMenu.onchange = () => setLanguage(languageMenu.value)
let preferred = 'en'
try { preferred = localStorage.getItem('kai-language') } catch {}
setLanguage(preferred)
