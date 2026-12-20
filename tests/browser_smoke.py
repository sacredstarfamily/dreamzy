from playwright.sync_api import sync_playwright, expect
import os
from pathlib import Path
with sync_playwright() as p:
    launch_options = {'headless': True, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if os.getenv('DREAMZY_CHROMIUM'):
        launch_options['executable_path'] = os.environ['DREAMZY_CHROMIUM']
    browser = p.chromium.launch(**launch_options)
    page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    user={'id':1,'first_name':'Test','last_name':'Dreamer','email':'test@example.invalid','username':'testdreamer'}
    public={'id':3,'dream':'I was flying across an ocean beneath a bright moon.','sleepStart':'11:30 PM','sleepEnd':'7:15 AM','dream_date':'2026-12-14T15:00:00Z','user_id':2,'isPublic':'PUBLIC','author':{'id':2,'username':'nightwalker'},'keywords':['ocean','flying'],'likes':2,'who_liked':[],'interpretations':[{'id':1,'interpretation':'Maybe the ocean represents freedom.','dream_id':3,'interpreter_id':2}]}
    journal=[{'id':4,'dream':'A quiet forest','sleepStart':'23:00','sleepEnd':'07:00','dream_date':'2026-12-15T15:00:00Z','user_id':1,'isPublic':'PRIVATE','author':{'id':1,'username':'testdreamer'},'keywords':['forest'],'likes':0,'who_liked':[],'interpretations':[]}]
    messages=[]
    def api(route):
        path=route.request.url.split('dreamzyapi.onrender.com')[1]; method=route.request.method
        data=route.request.post_data_json if method in ('POST','PUT') else None
        status=200; result=None
        if method=='OPTIONS':
            route.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}); return
        if path=='/token': result={'token':'mock-token','tokenExpiration':'2026-12-20T00:00:00Z'}
        elif path=='/users/me': result=user
        elif path=='/users' and method=='PUT':
            user.update(data);result=user
        elif path=='/getdreamz': result=[public]
        elif path=='/getdreamz/3': result=public
        elif path=='/getdreamz/3/sendlike':
            public['likes']+=1;public['who_liked']=[user['username']];result=public
        elif path=='/mydreamz' and method=='GET':result=journal
        elif path=='/mydreamz' and method=='POST':
            result={**journal[0],**data,'id':5,'isPublic':data['exclusivity']};journal.append(result);status=201
        elif path=='/mydreamz/4' and method=='GET':result=journal[0]
        elif path=='/mydreamz/4' and method=='PUT':
            journal[0].update(data);journal[0]['isPublic']=data['exclusivity'];result=journal[0]
        elif path=='/interpretations' and method=='POST':
            result={'id':2,'interpretation':data['interpretation'],'interpreter_id':1,'dream_id':3};public['interpretations'].append(result);status=201
        elif path=='/users/messages/1' and method=='GET':result=messages
        elif path=='/users/messages/1' and method=='POST':
            assert isinstance(data['messageTo'],int)
            result={'id':1,'message':data['message'],'sender_id':1,'receiver_id':data['messageTo'],'log_date':'2026-12-15T15:00:00Z','sender':user};messages.append(result);status=201
        else:status=404;result={'error':'not found'}
        route.fulfill(status=status,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},json=result)
    page.route('https://dreamzyapi.onrender.com/**',api)
    url=os.getenv('DREAMZY_TEST_URL','http://127.0.0.1:4173')
    page.goto(url)
    expect(page.get_by_role('heading',name='Where your dreams find a home.')).to_be_visible(timeout=20000)
    expect(page.locator('.dream-scene-sheep')).to_be_visible()
    assert page.locator('.dream-scene-sheep').evaluate('(e) => e.complete && e.naturalWidth === 800')
    assert page.locator('.dream-scene-sleeper').evaluate('(e) => e.complete && e.naturalWidth === 1200')
    page.get_by_role('button',name='Hide dream animation').click()
    expect(page.locator('.dream-scene-logo')).to_be_visible()
    expect(page.locator('.dream-scene-sheep')).to_have_count(0)
    page.get_by_role('button',name='Show dream animation').click()
    expect(page.locator('.dream-scene-sheep')).to_be_visible()
    if os.getenv('DREAMZY_SCREENSHOTS'):
        Path(os.environ['DREAMZY_SCREENSHOTS']).mkdir(parents=True,exist_ok=True)
        page.screenshot(path=str(Path(os.environ['DREAMZY_SCREENSHOTS'])/'dreamzy-landing.png'),full_page=True)
    page.get_by_role('link',name='Log in').first.click()
    page.get_by_label('Username').fill('testdreamer');page.get_by_label('Password',exact=True).fill('test-password')
    page.get_by_role('button',name='Log in').click()
    expect(page.get_by_role('heading',name='Discover dreams')).to_be_visible(timeout=20000)
    expect(page.locator('.hero-art-compact .dream-scene-sheep')).to_be_visible()
    expect(page.get_by_text(public['dream'])).to_be_visible()
    page.get_by_role('button',name='Like dream, 2 likes').click()
    expect(page.get_by_role('button',name='Already liked')).to_be_disabled()
    page.get_by_role('link',name='1 interpretations').click()
    expect(page.get_by_text('Maybe the ocean represents freedom.')).to_be_visible()
    page.get_by_role('link',name='+ Add interpretation').click()
    page.get_by_label('Your interpretation').fill('The moon could reflect curiosity.')
    page.get_by_role('button',name='Submit interpretation').click()
    expect(page.get_by_text('The moon could reflect curiosity.')).to_be_visible()
    page.get_by_role('link',name='My journal').click()
    expect(page.get_by_text('A quiet forest')).to_be_visible()
    expect(page.get_by_text('8h 00m')).to_be_visible()
    if os.getenv('DREAMZY_SCREENSHOTS'):
        page.screenshot(path=str(Path(os.environ['DREAMZY_SCREENSHOTS'])/'dreamzy-journal.png'),full_page=True)
    page.get_by_role('button',name='+ New dream').click()
    page.get_by_label('What did you dream?').fill('A new dream about mountains')
    page.get_by_label('Keywords (optional)').fill('mountains, clouds, mountains')
    page.get_by_role('button',name='Save dream').click()
    expect(page.get_by_text('A new dream about mountains')).to_be_visible()
    assert journal[-1]['isPublic']=='PRIVATE' and journal[-1]['keywords']==['mountains','clouds']
    page.get_by_label('Search dreams').fill('forest')
    expect(page.get_by_text('A quiet forest')).to_be_visible()
    expect(page.get_by_text('A new dream about mountains')).not_to_be_visible()
    page.get_by_role('link',name='Edit').click()
    page.get_by_label('Woke up (optional)').fill('08:00')
    page.get_by_role('button',name='Save changes').click()
    expect(page.get_by_text('Sleep: 23:00 to 08:00')).to_be_visible()
    page.get_by_role('link',name='Messages').click()
    page.get_by_label('Recipient user ID').fill('2');page.get_by_label('Message',exact=True).fill('Hello dreamer')
    page.get_by_role('button',name='Send message').click()
    expect(page.get_by_text('Hello dreamer')).to_be_visible()
    page.get_by_role('link',name='Profile').click()
    page.get_by_label('First name').fill('Updated')
    page.get_by_role('button',name='Save profile').click()
    expect(page.get_by_role('heading',name='Updated Dreamer')).to_be_visible()
    page.get_by_role('link',name='Log out').click()
    expect(page.get_by_role('heading',name='Where your dreams find a home.')).to_be_visible()
    page.goto(url+'/dreams')
    expect(page.get_by_role('heading',name='Welcome back')).to_be_visible()
    mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,device_scale_factor=1,has_touch=True)
    mobile.goto(url)
    expect(mobile.get_by_role('heading',name='Where your dreams find a home.')).to_be_visible()
    if os.getenv('DREAMZY_SCREENSHOTS'):
        mobile.screenshot(path=str(Path(os.environ['DREAMZY_SCREENSHOTS'])/'dreamzy-mobile.png'),full_page=True)
    assert mobile.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    mobile.get_by_role('button',name='Toggle navigation').click()
    mobile.get_by_role('link',name='Get started').click()
    expect(mobile.get_by_role('heading',name='Start your dream journal')).to_be_visible()
    reduced=browser.new_page(reduced_motion='reduce')
    reduced.goto(url)
    expect(reduced.locator('.dream-scene-logo')).to_be_visible()
    expect(reduced.locator('.dream-scene-sheep')).to_have_count(0)
    assert not errors,errors
    print('PASS: landing, login, public feed, likes, interpretation list/create, private journal create/edit/filter, messaging, profile update, logout, protected routes, mobile navigation and layout. No browser JS exceptions.')
    browser.close()
