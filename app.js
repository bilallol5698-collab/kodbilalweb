document.documentElement.classList.add('js');

// Появление блоков при прокрутке
(function(){
  var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});
})();

// Баннер cookie: показывается при первом заходе
(function(){
  var K='kbw_cookie';
  try{if(localStorage.getItem(K))return}catch(e){}
  var b=document.createElement('div');
  b.className='cookie';b.setAttribute('role','dialog');b.setAttribute('aria-label','Использование cookie');
  b.innerHTML='<p>Мы используем cookie, чтобы сайт работал корректно и запоминал ваш выбор. Продолжая пользоваться сайтом, вы соглашаетесь с <a href="privacy.html#cookies">Политикой конфиденциальности</a>.</p><div class="cb"><button class="btn btn-sm" type="button" data-v="all">Принять</button><button class="btn btn-sm btn-ghost" type="button" data-v="ess">Только необходимые</button></div>';
  document.body.appendChild(b);
  setTimeout(function(){b.classList.add('on')},700);
  b.addEventListener('click',function(e){
    var v=e.target.getAttribute('data-v');if(!v)return;
    try{localStorage.setItem(K,v)}catch(err){}
    b.classList.remove('on');setTimeout(function(){b.remove()},800)
  });
})();

// Форма заявки: собирает сообщение и открывает мессенджер
(function(){
  var f=document.getElementById('req');if(!f)return;
  var $=function(id){return document.getElementById(id)},st=$('status'),svc='';
  f.querySelectorAll('.opt').forEach(function(o){o.addEventListener('click',function(){
    f.querySelectorAll('.opt').forEach(function(x){x.setAttribute('aria-pressed',x===o)});svc=o.textContent
  })});
  function build(){
    var n=$('f-name').value.trim(),c=$('f-contact').value.trim(),t=$('f-task').value.trim();
    if(!n||!c){st.className='status err';st.textContent='Укажите имя и телефон или ссылку на соцсети.';$(n?'f-contact':'f-name').focus();return null}
    if(!$('f-ok').checked){st.className='status err';st.textContent='Нужно согласие на обработку персональных данных.';return null}
    st.className='status';st.textContent='';
    return 'Здравствуйте! Меня зовут '+n+'. Хочу заказать сайт.'+(svc?' Формат: '+svc+'.':'')+(t?' О задаче: '+t+'.':'')+' Мои контакты: '+c
  }
  $('send-wa').addEventListener('click',function(){var t=build();if(t)window.open('https://wa.me/79207619963?text='+encodeURIComponent(t),'_blank','noopener')});
  $('send-tg').addEventListener('click',function(){
    var t=build();if(!t)return;
    var done=function(){st.textContent='Текст скопирован. Вставьте его в чат Telegram и отправьте.';window.open('https://t.me/obscurantizm1','_blank','noopener')};
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(done,done)}
    else{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();done()}
  });
})();

// Консультант: клиент сам выбирает вопрос, помощник отвечает готовым текстом
(function(){
  var C=[['Позвонить','tel:+79207619963'],['WhatsApp','https://wa.me/79207619963'],['Telegram','https://t.me/obscurantizm1'],['Оставить заявку','index.html#contacts']];
  var Q=[
   {q:'Сколько стоит сайт?',a:'Сайт-визитка — от 3000 руб, лендинг — от 5000 руб, индивидуальные проекты — по запросу. В цену входят адаптивная вёрстка, кнопки связи, форма заявки, размещение в интернете и правки после запуска. Свой домен оплачивается отдельно.'},
   {q:'Как проходит работа?',a:'Четыре шага: 1) вы рассказываете о бизнесе и задаче; 2) я показываю первый вариант за 1–2 дня; 3) мы вносим правки; 4) после вашего согласия договариваемся об оплате и запускаем сайт.'},
   {q:'Сколько ждать первый вариант?',a:'Первый вариант я показываю уже через 1–2 дня после обсуждения задачи.'},
   {q:'Когда нужно платить?',a:'Сначала вы смотрите готовый первый вариант и только потом, если он вам подходит, мы договариваемся об оплате.'},
   {q:'Что нужно от меня?',a:'Расскажите о бизнесе и о том, что хотите показать. Если есть логотип, фото, цены и контакты, пришлите их. Если чего-то нет, я предложу структуру и помогу с текстами.'},
   {q:'Нужен ли свой домен?',a:'Сайт можно разместить по обычной ссылке, но собственный адрес вида «ваш-бизнес.ru» выглядит солиднее. Домен покупается отдельно, а подключить его к сайту я помогу.'},
   {q:'Будет ли сайт на телефоне?',a:'Да, вёрстка адаптивная: сайт одинаково удобно открывается на телефоне, планшете и компьютере.'},
   {q:'Покажите примеры работ',a:'Все мои работы собраны в портфолио: салоны красоты, магазин одежды и детейлинг-центр.',l:[['Открыть портфолио','portfolio.html']]},
   {q:'Как с вами связаться?',a:'Позвоните, напишите в мессенджер или оставьте заявку, я отвечу в течение дня.',l:C}
  ];
  var fab=document.createElement('button');
  fab.className='chat-fab';fab.type='button';fab.setAttribute('aria-expanded','false');
  fab.innerHTML='<span class="ci">?</span>Задать вопрос';
  var box=document.createElement('div');
  box.className='chat';box.setAttribute('role','dialog');box.setAttribute('aria-label','Консультант');
  box.innerHTML='<div class="ch"><span class="ava">K</span><span><b>Консультант</b><small>Автоматический помощник</small></span><button type="button" aria-label="Закрыть">×</button></div><div class="cm" aria-live="polite"></div><div class="cq"></div>';
  document.body.appendChild(fab);document.body.appendChild(box);
  var cm=box.querySelector('.cm'),cq=box.querySelector('.cq'),started=false;
  function add(cls,html){var d=document.createElement('div');d.className='m '+cls;d.innerHTML=html;cm.appendChild(d);cm.scrollTop=cm.scrollHeight;return d}
  function links(l){return l?'<br>'+l.map(function(x){return '<a href="'+x[1]+'"'+(x[1].indexOf('http')==0?' target="_blank" rel="noopener"':'')+'>'+x[0]+'</a>'}).join(''):''}
  function ask(i){
    add('me',Q[i].q);
    var t=add('bot','<span class="dots"><i></i><i></i><i></i></span>');
    setTimeout(function(){t.innerHTML=Q[i].a+links(Q[i].l);cm.scrollTop=cm.scrollHeight},650)
  }
  Q.forEach(function(x,i){var b=document.createElement('button');b.type='button';b.textContent=x.q;b.onclick=function(){ask(i)};cq.appendChild(b)});
  function open(v){
    box.classList.toggle('on',v);fab.setAttribute('aria-expanded',v);
    if(v&&!started){started=true;add('bot','Здравствуйте! Я автоматический помощник KodBilalWeb. Выберите вопрос ниже, и я отвечу.')}
  }
  fab.onclick=function(){open(!box.classList.contains('on'))};
  box.querySelector('.ch button').onclick=function(){open(false)};
  document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false)});
})();
