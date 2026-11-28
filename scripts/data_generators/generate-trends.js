// generate-trends.js
// Generates the Explore "trends" records (spotlights and topic cards per tab) for
// Sunreach: _id as a slug, tabId, order, topic, description, media, mediaAlt,
// mentionsCount, mentionsUnit, activityLabel and voices.
//
// Rules:
// - "voices" are the 3 most prominent people discussing a topic, and they are REAL
//   users: handles taken from users.json (the backend resolves them against the
//   `users` collection and drops the ones that do not exist). They are never
//   invented. Prominence is approximated with the follower count, so the voices of a
//   trend are drawn among the best-known active users.
// - "media" is the URL of an image of the fixed media pool (media-registry.js,
//   served by the backend media route), never an external URL.
// - Exactly one item per tab may carry "activityLabel" instead of
//   mentionsCount/mentionsUnit (live/ongoing stories).
//
// Usage (run it AFTER generate-users):
//   node generate-trends.js [usersJsonPath] > trends.json
//   node generate-trends.js users.json > trends.json

import { fakerEN as F } from '@faker-js/faker';
import { readCollection } from './json-io.js';
import { createMediaRegistry } from './media-registry.js';

const USERS_PATH = process.argv[2] || 'users.json';
const media = createMediaRegistry();

const PROMINENT_USER_COUNT = 24;
const prominentHandles = readCollection(USERS_PATH)
  .filter((u) => u.isActive !== false && typeof u.handle === 'string' && u.handle)
  .sort((a, b) => (b.stats?.followers ?? 0) - (a.stats?.followers ?? 0))
  .slice(0, PROMINENT_USER_COUNT)
  .map((u) => u.handle);

if (prominentHandles.length < 3) {
  throw new Error(`Need at least 3 active users with a handle in "${USERS_PATH}" to build trend voices.`);
}

function randomVoices() {
  return F.helpers.arrayElements(prominentHandles, 3);
}

// [topic, description, hasMedia, mediaAlt] per tab. The first entry of each tab's
// array becomes that tab's "-spotlight" (order-leading) item.
const TAB_CONTENT = {
  'for-you': [
    ['Personalized morning digest', 'Covers the markets open, today\u2019s institutional agenda and the weather forecast for your configured city.', true, 'Journalist checking headlines on a tablet next to printed financial charts.'],
    ['Priority mobility alerts', 'Transit and municipal services report closures on the main ring road, the north highway and station access.', null, null],
    ['Housing tracker', 'The housing ministry details the rental-assistance calendar for under-35s and the expanded youth voucher.', null, null],
    ['Mobile journalism courses', 'The local public university opens enrollment for digital verification and multimedia production workshops.', null, null],
    ['Saved energy coverage', 'Two research groups publish analysis on self-consumption and smart grids.', null, null],
    ['Personalized financial panel', 'The central bank and market regulator release updated forecasts on inflation and interest rates.', null, null],
  ],
  international: [
    ['Council approves energy relief plan', 'Heads of state agree on joint gas purchases and an extension to industrial price caps.', true, 'European leaders talking in a conference room with EU flags.'],
    ['G20 nears digital tax agreement', 'Finance ministers are drafting a common framework for taxing major tech platforms.', null, null],
    ['Municipal elections in the capital', 'The electoral commission confirms record turnout and details the vote-count schedule.', true, 'Voting booths set up in a sports hall.'],
    ['Dual-degree program expands', 'The education ministry adds scholarships for bilingual schools in peri-urban neighborhoods.', null, null],
    ['City expands refugee shelter network', 'Local authorities and the refugee agency open 1,200 temporary spots for displaced families.', true, 'Aid workers handing out paperwork to families at a reception center.'],
    ['Rapid bus corridors expand downtown', 'Transit authority announces a tender for 35 km of dedicated lanes and smart stations.', true, 'Passengers boarding an articulated bus at a modern stop.'],
  ],
  national: [
    ['Emergency crews coordinate river flooding', 'Regional authorities deploy 400 responders and monitoring drones to track the overflow.', true, 'Emergency staff reviewing weather maps at a forward command post.'],
    ['National youth housing plan', 'The cabinet approves major funding to back mortgages and expand the youth rental voucher.', null, null],
    ['Atlantic storm system', 'The weather service keeps an orange alert in place for the northwest coast, with gusts above 120 km/h.', null, null],
    ['Four-day workweek pilot', 'Labor authorities publish preliminary results from the companies enrolled and the impact on productivity.', true, 'Office team reviewing reports around a shared desk.'],
    ['Mobile health clinics expand', 'Regional health services add two mobile units for cancer screenings in rural areas.', true, 'Medical staff checking equipment inside a mobile health unit.'],
    ['Downtown congestion charge proposal', 'City hall opens public comment on a low-emissions zone for the historic center.', null, null],
  ],
  society: [
    ['National long-term care plan', 'Social services announce staffing increases and a new tracking platform for dependents.', true, 'Care worker accompanying an elderly resident at a day center.'],
    ['Schools extend playground hours', 'Education signs agreements with municipalities to guarantee safe spaces after class.', null, null],
    ['Mobile food markets roll out', 'Agriculture ministry backs traveling markets with locally sourced goods in provincial capitals.', null, null],
    ['Regional bookmobiles launch routes', 'Local governments unveil bookmobile routes carrying more than 50,000 titles.', true, 'Librarians organizing books at an outdoor book fair.'],
    ['Mental health moves to primary care', 'Health authorities launch a campaign to strengthen psychological support at general clinics.', null, null],
  ],
  culture: [
    ['Theater revives former factory space', 'A leading performing-arts institute opens a permanent stage inside a restored industrial building.', true, 'A cast bowing to the audience inside a converted industrial hall.'],
    ['Independent film festival lineup', 'The festival announces its official selection with 60 international premieres.', null, null],
    ['Virtual book club launches', 'The public library network schedules monthly sessions on Latin American fiction.', true, 'People on a video call together while reading at home.'],
    ['Outdoor music series returns', 'The city books acoustic sets on landmark rooftop terraces through the season.', null, null],
    ['New memorial murals unveiled', 'The city adds ten pieces to its street-art route honoring historic journalists.', null, null],
    ['Neighborhood audiovisual archive', 'A local archive digitizes resident interviews and folds them into the municipal collection.', true, 'Archivists reviewing photographic material in an archive room.'],
  ],
  sports: [
    ['Women\u2019s futsal league final', 'The federation streams the final in full HD with live stats and commentary.', true, 'A women\u2019s team celebrating a goal in front of their fans.'],
    ['Metropolitan league final', 'The home club claims the title with a 3-2 win in a closely fought final.', null, null],
    ['Charity cycling route', 'More than 2,000 riders complete the mountain route to raise funds for pediatric cancer research.', true, 'A pack of cyclists riding along a mountain road.'],
    ['Youth academy promotion', 'The women\u2019s youth squad moves up a division after an unbeaten season.', true, 'Young players gathered around their coach.'],
    ['Gym scheduling expands', 'The regional authority extends evening access for school clubs and municipal leagues.', null, null],
    ['Fantasy league goes collaborative', 'League users are sharing crowd-sourced stats and matchday projections.', null, null],
  ],
};

const results = [];
let order = 1;

for (const [tabId, items] of Object.entries(TAB_CONTENT)) {
  items.forEach((item, idx) => {
    const [topic, description, hasMedia, mediaAlt] = item;
    const isSpotlight = idx === 0;
    // Roughly a fifth of items (usually the tab's own spotlight, sometimes
    // another standout one) trade mention counts for a live-activity label.
    const useActivityLabel = isSpotlight ? F.datatype.boolean(0.5) : F.datatype.boolean(0.12);

    results.push({
      _id: isSpotlight ? `${tabId}-spotlight` : `${tabId}-${idx}`,
      tabId,
      order: order++,
      topic,
      description,
      media: hasMedia ? media.image().url : null,
      mediaAlt: hasMedia ? mediaAlt : null,
      mentionsCount: useActivityLabel ? null : F.number.int({ min: 3500, max: 27000 }),
      mentionsUnit: useActivityLabel ? null : F.helpers.arrayElement(['mentions', 'mentions', 'mentions', 'updates']),
      activityLabel: useActivityLabel ? F.helpers.arrayElement(['Live coverage', 'Minute-by-minute coverage', 'National coverage']) : null,
      voices: randomVoices(),
    });
  });
}

process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
