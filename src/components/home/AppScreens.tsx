// Made-up app screens shown inside the phones. Simple drawings, not screenshots:
// each one shows a single idea, so it still reads at a glance on a small phone.
import { Coin, Face, Icon } from './Art';

/** Races, clubs, runners. */
export function FindScreens() {
  return (
    <div className="ui-track">
      <div className="ui-s0">
        <div className="ui-h">Find a race</div>
        <div className="ui-f">
          <u className="on">10K</u>
          <u>21K</u>
          <u>42K</u>
        </div>
        <div className="ui-c ui-p">
          <svg className="ui-art" viewBox="0 0 240 118" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="240" height="118" fill="#FFD9C9" />
            <circle cx="176" cy="46" r="22" fill="#FFB02E" />
            <path d="M0 84c40-34 78-30 116-8s78 18 124-12v54H0z" fill="#F58A6B" />
            <path d="M0 100c50-20 110-18 240-2v20H0z" fill="#8ACB8F" />
            <path d="M84 118l24-27h28l24 27z" fill="#fff" />
            <path d="M122 95v5M122 105v9" stroke="#C9CDD4" strokeWidth="3" strokeLinecap="round" />
            <path d="M86 98V56M158 98V56" stroke="#121515" strokeWidth="5" strokeLinecap="round" />
            <rect x="80" y="44" width="84" height="22" rx="6" fill="#E6232A" />
            <text x="122" y="60" textAnchor="middle" fontFamily="Poppins" fontWeight="700" fontSize="13" fill="#fff">START</text>
          </svg>
          <div className="ui-in">
            <b className="ui-t">Sunrise 10K</b>
            <span>Sunday, 17 Jan · Mumbai</span>
            <em className="ui-b red">Register · ₹499</em>
          </div>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#C9D3FF' }}>
            <Icon name="flag" size={20} />
          </i>
          <div className="ui-g">
            <b>City Half</b>
            <span>Sun, 24 Jan · Pune</span>
          </div>
        </div>
      </div>
      <div className="ui-s0">
        <div className="ui-h">Clubs near you</div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#FFC93C' }}>
            <Icon name="sunrise" size={20} />
          </i>
          <div className="ui-g">
            <b>Dawn Club</b>
            <span>Sun, 6 AM</span>
          </div>
          <em className="ui-s ok">Joined</em>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#A9DFAC' }}>
            <Icon name="hill" size={20} />
          </i>
          <div className="ui-g">
            <b>Hill Club</b>
            <span>Sat, 6 AM</span>
          </div>
          <em className="ui-s">Join</em>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#FFC2CC' }}>
            <Icon name="heart" size={20} />
          </i>
          <div className="ui-g">
            <b>Easy Pace</b>
            <span>Wed, 7 PM</span>
          </div>
          <em className="ui-s">Join</em>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#C9D3FF' }}>
            <Icon name="bolt" size={20} />
          </i>
          <div className="ui-g">
            <b>Night Run</b>
            <span>Fri, 8 PM</span>
          </div>
          <em className="ui-s">Join</em>
        </div>
      </div>
      <div className="ui-s0">
        <div className="ui-h">Runners near you</div>
        <div className="ui-c ui-in ui-m">
          <Face who="priya" size={104} />
          <b className="ui-t">Priya</b>
          <span>Runs 5K · 2 km from you</span>
          <em className="ui-b">Follow</em>
        </div>
        <div className="ui-c ui-r">
          <Face who="kabir" size={44} />
          <div className="ui-g">
            <b>Kabir</b>
            <span>Runs 10K</span>
          </div>
          <em className="ui-s">Follow</em>
        </div>
        <div className="ui-c ui-r">
          <Face who="sara" size={44} />
          <div className="ui-g">
            <b>Sara</b>
            <span>Runs 21K</span>
          </div>
          <em className="ui-s">Follow</em>
        </div>
      </div>
    </div>
  );
}

/** Coaches and physios, AI analysis, plans. */
export function TrainScreens() {
  return (
    <div className="ui-track">
      <div className="ui-s0">
        <div className="ui-h">Book an expert</div>
        <div className="ui-c ui-in">
          <div className="ui-r">
            <Face who="sara" size={56} />
            <div className="ui-g">
              <b>Coach Sara</b>
              <span>Running coach</span>
              <em className="ui-v"><Icon name="tick" size={12} weight={3} />Certified</em>
            </div>
          </div>
          <div className="ui-f">
            <u className="on">Tue 7 AM</u>
            <u>Thu 7 AM</u>
          </div>
          <em className="ui-b">Book a session</em>
        </div>
        <div className="ui-c ui-in">
          <div className="ui-r">
            <Face who="kabir" size={56} />
            <div className="ui-g">
              <b>Dr Kabir</b>
              <span>Physio</span>
              <em className="ui-v"><Icon name="tick" size={12} weight={3} />Certified</em>
            </div>
          </div>
          <div className="ui-f">
            <u>Wed 6 PM</u>
            <u>Fri 6 PM</u>
          </div>
        </div>
      </div>
      <div className="ui-s0">
        <div className="ui-h">Your 5 km run</div>
        <div className="ui-c ui-in">
          <span>Speed, km by km</span>
          <div className="ui-bars">
            <i style={{ height: '48%', background: '#D5DAE3' }} />
            <i style={{ height: '46%', background: '#D5DAE3' }} />
            <i style={{ height: '52%', background: '#D5DAE3' }} />
            <i style={{ height: '78%', background: '#1FA35B' }} />
            <i style={{ height: '92%', background: '#1FA35B' }} />
          </div>
          <div className="ui-x">
            <i>1</i>
            <i>2</i>
            <i>3</i>
            <i>4</i>
            <i>5</i>
          </div>
        </div>
        <div className="ui-c ui-in ui-ai">
          <div className="ui-r">
            <i className="ui-i" style={{ background: '#121515', color: '#fff' }}>
              <Icon name="sparkle" size={20} />
            </i>
            <b>What AI noticed</b>
          </div>
          <p>You sped up in the last 2 km. You have more in the tank.</p>
          <p><b>Next run:</b> add 1 km.</p>
        </div>
      </div>
      <div className="ui-s0">
        <div className="ui-h">Couch to 5K</div>
        <div className="ui-c ui-in">
          <div className="ui-r">
            <b>Week 3 of 8</b>
          </div>
          <div className="ui-bar">
            <i style={{ width: '34%' }} />
          </div>
        </div>
        <div className="ui-c ui-in">
          <div className="ui-r ui-d">
            <i className="ui-i sm" style={{ background: '#1FA35B', color: '#fff' }}>
              <Icon name="tick" size={16} weight={3} />
            </i>
            <div className="ui-g">
              <b>Easy 2 km</b>
              <span>Monday</span>
            </div>
          </div>
          <div className="ui-r ui-d">
            <i className="ui-i sm" style={{ background: '#1FA35B', color: '#fff' }}>
              <Icon name="tick" size={16} weight={3} />
            </i>
            <div className="ui-g">
              <b>Run and walk, 20 min</b>
              <span>Wednesday</span>
            </div>
          </div>
          <div className="ui-r ui-d">
            <i className="ui-i sm" style={{ border: '2px solid #E6232A', background: '#fff' }} />
            <div className="ui-g">
              <b>Easy 3 km</b>
              <span>Today</span>
            </div>
          </div>
          <div className="ui-r ui-d">
            <i className="ui-i sm" style={{ border: '2px solid #D5DAE3', background: '#fff' }} />
            <div className="ui-g">
              <b>Long run, 4 km</b>
              <span>Sunday</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Challenges, rewards, marketplace. */
export function WinScreens() {
  return (
    <div className="ui-track">
      <div className="ui-s0">
        <div className="ui-h">100 km in January</div>
        <div className="ui-c ui-in ui-m">
          <div className="ui-ring">
            <svg width="176" height="176" viewBox="0 0 176 176" aria-hidden="true">
              <circle cx="88" cy="88" r="74" fill="none" stroke="#E6E9EF" strokeWidth="18" />
              <circle cx="88" cy="88" r="74" fill="none" stroke="#E6232A" strokeWidth="18" strokeLinecap="round" strokeDasharray="288 465" transform="rotate(-90 88 88)" />
            </svg>
            <div>
              <b>62</b>
              <span>of 100 km</span>
            </div>
          </div>
          <span>38 km to go · 12 days left</span>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#FFE08A' }}>
            <Icon name="star" size={20} />
          </i>
          <div className="ui-g">
            <b>Finish to win</b>
            <span>500 runics</span>
          </div>
        </div>
      </div>
      <div className="ui-s0">
        <div className="ui-h">Your rewards</div>
        <div className="ui-c ui-in ui-gold">
          <div className="ui-r">
            <Coin />
            <div className="ui-g">
              <span>You have</span>
              <b className="ui-t">1,200 runics</b>
            </div>
          </div>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#FFC2CC' }}>
            <Icon name="shirt" size={20} />
          </i>
          <div className="ui-g">
            <b>T-shirt</b>
            <span>1,000 runics</span>
          </div>
          <em className="ui-s red">Get it</em>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#C9D3FF' }}>
            <Icon name="gift" size={20} />
          </i>
          <div className="ui-g">
            <b>Gift card</b>
            <span>1,100 runics</span>
          </div>
          <em className="ui-s red">Get it</em>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#A9DFAC' }}>
            <Icon name="cash" size={20} />
          </i>
          <div className="ui-g">
            <b>Cash prizes</b>
            <span>For challenge winners</span>
          </div>
        </div>
      </div>
      <div className="ui-s0">
        <div className="ui-h">Runner’s shop</div>
        <div className="ui-gr">
          <div className="ui-c ui-pr">
            <div style={{ background: '#FFE0D6' }}>
              <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
                <path d="M22 10L8 18l5 11 6-3v28h26V26l6 3 5-11-14-8c-3 6-17 6-20 0z" fill="#E6232A" />
              </svg>
            </div>
            <b>T-shirt</b>
            <span>₹799</span>
          </div>
          <div className="ui-c ui-pr">
            <div style={{ background: '#DCE3FF' }}>
              <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
                <rect x="25" y="6" width="14" height="9" rx="3" fill="#121515" />
                <rect x="19" y="15" width="26" height="43" rx="8" fill="#1F5BFF" />
                <rect x="19" y="30" width="26" height="12" fill="#fff" />
              </svg>
            </div>
            <b>Bottle</b>
            <span>₹499</span>
          </div>
          <div className="ui-c ui-pr">
            <div style={{ background: '#D9F2DB' }}>
              <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
                <path d="M18 8h28l-3 8 3 40H18l3-40z" fill="#1FA35B" />
                <rect x="24" y="26" width="16" height="18" rx="4" fill="#fff" />
              </svg>
            </div>
            <b>Energy gel</b>
            <span>₹120</span>
          </div>
          <div className="ui-c ui-pr">
            <div style={{ background: '#FFF0C2' }}>
              <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
                <path d="M24 6h17v27c0 4 2 6 6 9l5 4c4 4 1 11-5 11h-7c-4 0-7-2-9-5L25 42c-1-2-1-4-1-6z" fill="#121515" />
                <path d="M24 14h17" stroke="#FFC93C" strokeWidth="5" />
              </svg>
            </div>
            <b>Socks</b>
            <span>₹299</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeekScreen() {
  return (
    <div className="ui">
      <div className="ui-s0">
        <div className="ui-h">Your week</div>
        <div className="ui-c ui-in">
          <span>Today</span>
          <b className="ui-t">Easy 5 km</b>
          <em className="ui-b red">Start run</em>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#FCD667' }}>
            <Icon name="clubs" size={20} />
          </i>
          <div className="ui-g">
            <b>Dawn Club run</b>
            <span>Sunday, 6 AM</span>
          </div>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#A3B5FB' }}>
            <Icon name="flag" size={20} />
          </i>
          <div className="ui-g">
            <b>City Half</b>
            <span>In 3 weeks</span>
          </div>
        </div>
        <div className="ui-c ui-r">
          <i className="ui-i" style={{ background: '#A8DFAB' }}>
            <Icon name="trophy" size={20} />
          </i>
          <div className="ui-g">
            <b>100 km challenge</b>
            <span>62 km done</span>
          </div>
        </div>
      </div>
    </div>
  );
}
