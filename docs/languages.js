// English is read from index.html. Each row adds Traditional Chinese and Korean.
const translations = [
  ['.tabs > a:first-child','關於 Kai','포트폴리오'],
  ['.tabs > a[href="#classes"]','課程','클래스'],
  ['.class-caption','近期課程','다음 수업'],
  ['.register','立即報名','수업 신청'],
  ['#line-title','Kai 的 LINE 社群','Kai의 LINE 커뮤니티'],
  ['.line-community p','接收 Kai 的課程訊息以及上課影片連結','Kai의 수업 소식과 수업 영상 링크를 받아보세요.'],
  ['.line-community a','加入社群','LINE 커뮤니티 참여하기'],
  ['.back','← 返回','← 뒤로'],
  ['header p','舞者｜編舞家｜動作設計','댄서 | 안무가 | 무브먼트 코치'],
  ['#about','關於 Kai','카이 소개'],
  ['.bio p:first-child','Kai Chang 是來自台灣的舞者、編舞家。2019 年，他前往洛杉磯，繼續發展舞蹈事業。','카이 창(Kai Chang)은 대만 출신 댄서이자 안무가입니다. 2019년 미국 로스앤젤레스로 건너가 댄서로 활동해 왔습니다.'],
  ['.bio p:nth-child(2)','Kai 曾師從國際知名舞蹈老師 JoJo Gomez、Haley Messick，並與 Bobby Newberry、Dolores Ninja、Eric Sanchez、Marie Poppins 等國際編舞家合作，累積豐富的專業舞蹈經驗。','카이는 세계적으로 저명한 댄스 강사 JoJo Gomez와 Haley Messick에게 사사했습니다. 또한 Bobby Newberry, Dolores Ninja, Eric Sanchez, Marie Poppins 등 세계적인 안무가들과 협업하며 전문 댄서로서 풍부한 경험을 쌓았습니다.'],
  ['.bio p:last-child','Kai 以他鮮明又多元的編舞風格著稱，曾在洛杉磯世界知名的 Millennium Dance Complex 舞蹈教室授課，並在洛杉磯與台北舉辦多場工作坊。除了舞蹈，他也從事模特兒與動作設計工作，曾參與洛杉磯時裝週（LAFW），也曾登上《Vogue Italia》，並與 Levi’s TW 合作。','개성 있는 안무로 주목받는 카이는 로스앤젤레스의 밀레니엄 댄스 콤플렉스에서 수업을 진행했고, 로스앤젤레스와 타이베이에서 여러 차례 워크숍을 열었습니다. 모델이자 무브먼트 코치로도 활동하며 로스앤젤레스 패션 위크(LAFW)에 참여하고 Vogue Italia, Levi’s와 협업했습니다.'],
  ['#videos','編舞作品','안무 영상'],
  ['.headshots .expand','更多形象照','프로필 사진 더 보기','aria-label'],
  ['.gallery .expand','更多演出紀錄','공연 더 보기','aria-label'],
  ['.clip','播放 88Z 演出','88Z 공연 재생','aria-label'],
  ['#portfolio','個人形象照','프로필 사진'],
  ['.gallery h2','演出紀錄','공연 사진'],
  ['.gallery span','演唱會、時裝秀、舞台演出與影像作品','콘서트, 패션쇼, 무대 공연 및 영상 작업'],
  ['.campaign h2','Levi’s 台灣形象廣告','리바이스 대만 캠페인'],
  ['.campaign span','動作設計','무브먼트 디렉팅'],
  ['.tabs > a[href="#contact"]','聯絡','문의'],
  ['#contact-title','聯絡 Kai','섭외 및 문의'],
  ['label:first-child span','姓名 *','이름 *'],
  ['label:nth-child(2) span','電子信箱 *','이메일 주소 *'],
  ['label:nth-child(3) span','訊息 *','문의 내용 *'],
  ['input:not([type])','請輸入姓名','이름을 입력해 주세요','placeholder'],
  ['input[type=email]','請輸入電子信箱','이메일 주소를 입력해 주세요','placeholder'],
  ['form textarea','請輸入訊息','문의 내용을 입력해 주세요','placeholder'],
  ['form button','送出','보내기'],
  ['footer a','↑ 回到頂端','↑ 맨 위로'],
  ['#draft p','請複製下方內容，到 Instagram 私訊 Kai。這裡不會自動傳送訊息。','아래 내용을 복사해 카이에게 인스타그램 DM으로 보내 주세요. 이 페이지에서는 메시지가 자동으로 전송되지 않습니다.'],
  ['#draft a','開啟 Instagram ↗','인스타그램 열기 ↗'],
  ['#draft button','關閉','닫기','aria-label'],
  ['#draft textarea','訊息草稿','메시지 초안','aria-label'],
  ['.tabs','主選單','메인 메뉴','aria-label'],
  ['.languages','語言','언어','aria-label'],
  ['.signup iframe','Kai Chang 台北課程報名','Kai Chang 타이베이 클래스 신청','title']
].map(([selector,zh,ko,attr]) => {
  const el = document.querySelector(selector)
  if(!el)return null
  const en = attr ? el.getAttribute(attr) : el.textContent
  return {el,attr,en,'zh-Hant':zh,ko}
}).filter(Boolean)
const trainingBio = document.createElement('p')
const trainingText = {
  'zh-Hant': '他接受過 Heels、Jazz Funk、Voguing、Hip-Hop 及 Waacking 等多元舞風的專業訓練，尤以 Heels 與 Jazz Funk 見長。',
  ko: '힐댄스(Heels), 재즈 펑크(Jazz Funk), 보깅(Voguing), 힙합(Hip-Hop), 왁킹(Waacking) 등 다양한 장르에서 전문적인 훈련을 받았으며, 특히 힐댄스와 재즈 펑크에 강점을 보입니다.'
}
document.querySelector('.bio p:nth-child(2)').after(trainingBio)
const choices = document.querySelectorAll('.languages button')
function setLanguage(lang) {
  if (!['en','zh-Hant','ko'].includes(lang)) lang = 'en'
  document.documentElement.lang = lang
  trainingBio.hidden = !trainingText[lang]
  trainingBio.textContent = trainingText[lang] || ''
  for (const item of translations) {
    if (item.attr) item.el.setAttribute(item.attr,item[lang])
    else item.el.textContent = item[lang]
  }
  if(lang!=='en'){
    const subtitle=document.querySelector('#home p')
    const parts=subtitle.textContent.split(/([|｜])/)
    subtitle.replaceChildren(...parts.map((text,i)=>{
      const span=document.createElement('span')
      span.textContent=i%2?'|':text.trim()
      return span
    }))
  }
  choices.forEach(button => button.setAttribute('aria-pressed',button.lang === lang))
  document.dispatchEvent(new Event("languagechange-kai"))
  try { localStorage.setItem('kai-language',lang) } catch {}
}
choices.forEach(button => button.onclick = () => setLanguage(button.lang))
let preferred = 'en'
try { preferred = localStorage.getItem('kai-language') } catch {}
setLanguage(preferred)

new ResizeObserver(([entry])=>{
  if(entry.contentRect.width) document.querySelector('#home').style.setProperty('--title-width',entry.contentRect.width+'px')
}).observe(document.querySelector('#home h1'))
