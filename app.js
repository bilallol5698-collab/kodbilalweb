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
