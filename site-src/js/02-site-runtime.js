// 添加网站运行时间统计
function siteTime() {
  const seconds = 1000;
  const minutes = seconds * 60;
  const hours = minutes * 60;
  const days = hours * 24;
  const years = days * 365;
  const today = new Date();
  const startTime = new Date('2025-01-01'); // 网站开始运行日期
  const timeOld = today.getTime() - startTime.getTime();
  const yearsOld = Math.floor(timeOld / years);
  const daysOld = Math.floor((timeOld % years) / days);
  const hoursOld = Math.floor((timeOld % days) / hours);
  const minutesOld = Math.floor((timeOld % hours) / minutes);
  const secondsOld = Math.floor((timeOld % minutes) / seconds);

  const runTimeElement = document.getElementById('site-runtime');
  if (runTimeElement) {
    runTimeElement.innerHTML = `本站已运行 ${yearsOld}年 ${daysOld}天 ${hoursOld}时 ${minutesOld}分 ${secondsOld}秒`;
  }
  
  setTimeout(siteTime, 1000);
}

// 页面加载完成后启动网站运行时间统计
window.addEventListener('load', siteTime);
