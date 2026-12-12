export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  author: string;
  authorRole: string;
  image: string;
  category: string;
  readTime: string;
  tags: string[];
  slug?: string;
  isPublished?: boolean;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "essential-tools-2026",
    title: "Top 5 Tools Every Master Goldsmith Needs in 2026",
    excerpt: "Discover the essential tools that can exponentially increase your productivity, precision, and profit margins in jewelry manufacturing.",
    content: `
      <p>The landscape of jewelry manufacturing is rapidly evolving. Traditional hand tools alone are no longer enough to maintain the precision, yield, and speed demanded by modern jewelry ateliers. Investing in bench-grade, calibrated tools directly impacts profit margins and finish quality.</p>
      
      <h3>1. High-Torque Precision Micromotors</h3>
      <p>A reliable micromotor is the true extension of a master goldsmith's hand. High-torque systems like the <a href="/shop/marathon-m4-lab-micromotor-4222" class="text-[#966E2E] font-semibold underline">Marathon M4 Lab Micromotor</a> and <a href="/shop/saeshin-strong-204-micromotor-system" class="text-[#966E2E] font-semibold underline">Saeshin Strong 204 System</a> deliver up to 35,000 RPM with vibration-free concentricity, essential for pavé stone setting, precise seat cutting, and delicate rotary carving.</p>

      <h3>2. Heavy-Duty Combination Rolling Mills (Tar Patti Machines)</h3>
      <p>Uniform sheet thickness and consistent wire gauge require hardened alloy rollers. A precision machine such as the <a href="/shop/3-rolling-mill-machine-tar-patti-machine-for-gold-silver-jewellery-wire-sheet-metal-forming-tool-durable-heavy-duty-multicolour-8989" class="text-[#966E2E] font-semibold underline">3" Manual Combination Rolling Mill (Tar Patti Machine)</a> provides high-reduction gear ratios to reduce physical fatigue while eliminating surface waviness in gold and silver stock.</p>

      <h3>3. Non-Magnetic Stainless Steel Tweezers & Mini Diagonal Nippers</h3>
      <p>Handling delicate prongs and solder pallions requires tweezers that never magnetize or bend under heat. The <a href="/shop/dinanath-s-15f-stainless-steel-tweezers-1dz-3852" class="text-[#966E2E] font-semibold underline">Dinanath 15F Stainless Steel Tweezers</a> offer needle-point alignment, paired with <a href="/shop/dinanath-s-stainless-steel-mini-diagonal-nipper-4601" class="text-[#966E2E] font-semibold underline">Stainless Steel Mini Diagonal Nippers</a> for flush wire cuts.</p>

      <h3>4. Forged Half-Round Pliers & Shaping Mandrels</h3>
      <p>Smooth bends without tool chatter or surface marring depend on high-grade forged pliers like the <a href="/shop/dinanath-s-steel-nose-half-round-plier-2957" class="text-[#966E2E] font-semibold underline">Steel Nose Half Round Plier</a> and precision ring mandrels calibrated for Indian and international size scales.</p>

      <h3>5. Specialized Setting Burs & Graphite Crucibles</h3>
      <p>High-speed tungsten carbide burs create clean seats for diamonds and coloured gems, while <a href="/shop/dinanaths-graphite-crucible-1405" class="text-[#966E2E] font-semibold underline">Graphite Crucibles</a> provide high thermal shock resistance during alloy melting and torch casting.</p>

      <blockquote>"The craftsman is only as good as his tools, but choosing the right tools is the mark of a master craftsman."</blockquote>

      <p>Equipping your atelier with calibrated, bench-tested equipment ensures consistency, reduces metal loss, and elevates finish standards across your jewellery collections.</p>
    `,
    date: "Feb 10, 2026",
    author: "Dinanath Technical Editorial Team",
    authorRole: "Senior Goldsmithing Specialist",
    image: "https://images.unsplash.com/photo-1599643478524-fb66f4538638?q=80&w=2000&auto=format&fit=crop",
    category: "Guides",
    readTime: "5 min read",
    tags: ["Tools", "Equipment", "Goldsmithing", "Upgrades"]
  },
  {
    id: "gold-casting-techniques",
    title: "Understanding High-Yield Gold Casting Techniques",
    excerpt: "A deep dive into vacuum casting versus centrifugal casting. We explore which methodology guarantees the best yield for your specific workshop setup.",
    content: `
      <p>Casting is the most critical and temperamental phase of precious metal manufacturing. A flawlessly detailed wax master means nothing if porosity, incomplete fills, or shrinkage defects compromise the cast. Choosing the right casting technology determines your workshop's daily yield.</p>

      <h3>Vacuum Assist Casting: The Precision Standard</h3>
      <p>Vacuum assist casting utilizes a sealed vacuum chamber to extract air through perforated investment flasks while molten metal is drawn downwards into the cavities. Equipment such as the <a href="/shop/2-in-1-manual-casting-machine-2939" class="text-[#966E2E] font-semibold underline">2-in-1 Manual Casting Machine</a> and <a href="/shop/auto-clamp-wax-injector-with-vaccum-pump-0837" class="text-[#966E2E] font-semibold underline">Auto Clamp Vacuum Wax Injector</a> allows micro-filigree and delicate prongs to fill completely without turbulence.</p>
      <p><strong>Key Advantages:</strong> Superior consistency for intricate micro-pavé mountings, lower oxidation risk, and safer bench operation without exposed mechanical spinning arms.</p>

      <h3>Centrifugal Casting: The High-Force Workhorse</h3>
      <p>Centrifugal casting harnesses mechanical inertia to forcefully inject molten gold into the flask via a balanced rotating arm.</p>
      <p><strong>Key Advantages:</strong> High hydraulic head pressure ideal for dense signet rings, heavy kada bangles, and thick bridal components where maximum metal density is required.</p>

      <h3>Fluxing & Melting Best Practices</h3>
      <p>Regardless of machine choice, proper melting with pure borax flux like <a href="/shop/suhaga-goti-khaar-goti-7767" class="text-[#966E2E] font-semibold underline">Suhaga Goti (Solid Borax)</a> in premium <a href="/shop/dinanaths-graphite-crucible-1405" class="text-[#966E2E] font-semibold underline">Graphite Crucibles</a> is mandatory to prevent slag inclusions and porous surfaces in the final casting tree.</p>
    `,
    date: "Jan 25, 2026",
    author: "Dinanath Technical Editorial Team",
    authorRole: "Metallurgy & Casting Specialist",
    image: "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?q=80&w=2000&auto=format&fit=crop",
    category: "Technical",
    readTime: "6 min read",
    tags: ["Casting", "Vacuum", "Centrifugal", "Manufacturing"]
  },
  {
    id: "maintenance-rolling-mills",
    title: "Crucial Maintenance Routines for Rolling Mills",
    excerpt: "Extend the life of your expensive rolling machinery with these simple, non-negotiable maintenance routines implemented by top factories.",
    content: `
      <p>A rolling mill is often the most expensive piece of equipment on a jeweler's bench. It is a workhorse that operates under immense pressure. Without proper care, the hardened steel rollers can become pitted, permanently transferring flaws to your sheet and wire.</p>

      <h3>1. Daily Cleaning is Non-Negotiable</h3>
      <p>Never leave your mill dirty at the end of the day. Metal dust, especially silver and copper, can oxidize and cause micro-pitting on the rollers. Wipe the rollers down daily with a clean, soft cloth.</p>

      <h3>2. The Importance of Lubrication</h3>
      <p>The gears of your rolling mill endure incredible torque. Once a week, apply a high-quality machine grease to the main drive gears. Do NOT get grease on the flat rolling surfaces, as this will transfer to your precious metals.</p>

      <h3>3. Rust Prevention in Humid Climates</h3>
      <p>If your workshop is in a humid environment, rust is your biggest enemy. Keep a light coating of 3-in-1 oil on the rollers when the mill is not in use overnight. Before rolling fresh metal, simply wipe the oil away with a dry cloth and a tiny bit of denatured alcohol.</p>

      <h3>4. Avoid Over-Compression</h3>
      <p>Never try to reduce the thickness of your metal by too much in a single pass. This stresses the gears and the frame of the mill. Always anneal your metal properly between passes to keep it soft and pliable. "Roll, anneal, repeat" is the golden rule.</p>
    `,
    date: "Jan 12, 2026",
    author: "Ajay Soni",
    authorRole: "Machinery Expert",
    image: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=2000&auto=format&fit=crop",
    category: "Maintenance",
    readTime: "3 min read",
    tags: ["Machinery", "Maintenance", "Rolling Mills"]
  },
  {
    id: "evolution-polishing-compounds",
    title: "The Evolution of Polishing Compounds",
    excerpt: "From traditional rouge to advanced diamond pastes: understanding the chemistry behind achieving the perfect mirror finish.",
    content: `
      <p>Achieving a true mirror finish separates amateur work from master craftsmanship. Getting there, however, requires understanding the diverse and evolving world of polishing compounds.</p>

      <h3>The Classic: Jeweler's Rouge</h3>
      <p>Iron oxide (rouge) has been used for centuries. It's fantastic for bringing up a high polish on gold and silver, but it's exceptionally dirty, leaving red dust everywhere, and can sometimes drag on softer stones.</p>

      <h3>Modern Synthetic Alternatives</h3>
      <p>Dialux and Luxor compounds have formulated synthetic abrasives bound in cleaner fats and waxes. These cut faster and leave significantly less mess on the bench. Understanding the color-coding (e.g., White for universal, Blue for final gloss, Green for hard metals) is essential for an efficient polishing station.</p>

      <h3>Diamond Pastes for Platinum & Hard Metals</h3>
      <p>When working with platinum, palladium, or tough stainless steels, traditional compounds perform poorly. Diamond pastes, suspended in oil or water-soluble bases, cut cleanly and efficiently through these dense metals, achieving a polish that rouge could never dream of.</p>
    `,
    date: "Dec 30, 2025",
    author: "Dinanath Team",
    authorRole: "Finishing Department",
    image: "https://images.unsplash.com/photo-1611082578502-3acaff1922c1?q=80&w=2000&auto=format&fit=crop",
    category: "Technical",
    readTime: "5 min read",
    tags: ["Polishing", "Finishing", "Compounds", "Technique"]
  },
  {
    id: "bench-ergonomics",
    title: "Workshop Setup: Bench Ergonomics for Jewelers",
    excerpt: "Stop the back pain before it starts. A guide to setting up your jeweler's bench for maximum efficiency and long-term health.",
    content: `
      <p>Jeweling is infamous for destroying backs, necks, and eyes. However, this is almost entirely preventable with a proper ergonomic setup.</p>

      <h3>The Bench Height is Everything</h3>
      <p>Unlike a standard desk, a jeweler's bench must be high. The bench pin should be roughly at your sternum (chest) level. This forces you to bring the work up to your eyes, rather than bending your back and neck down to the work.</p>

      <h3>Seating Solutions</h3>
      <p>An adjustable, ergonomic chair is a must. Your feet should rest flat on the floor or on a dedicated footrest, taking pressure off your lower spine.</p>

      <h3>Lighting Cannot Be Ignored</h3>
      <p>To prevent eye strain, you need powerful, shadowless task lighting directed exactly at the bench pin. We recommend dual-arm LED lamps that can bathe the work area in bright daylight (circa 5000K-6000K) without generating heat.</p>
    `,
    date: "Dec 15, 2025",
    author: "Abhay Soni",
    authorRole: "Technical Director",
    image: "https://images.unsplash.com/photo-1516962080544-eac695c935d1?q=80&w=2000&auto=format&fit=crop",
    category: "Guides",
    readTime: "4 min read",
    tags: ["Workshop", "Ergonomics", "Health", "Setup"]
  },
  {
    id: "jewellery-rolling-mill-buying-guide-india",
    title: "How to Choose the Right Jewellery Rolling Mill (2026 Buying Guide for Indian Workshops)",
    excerpt: "Roller width, gear ratio, hardened steel vs tungsten, manual vs motorised — a practical buying guide for Indian goldsmiths comparing Tar Patti machines for gold, silver and copper work.",
    content: `
      <p>A rolling mill — known on every Chandni Chowk bench as the <em>Tar Patti machine</em> — is the backbone of any serious manufacturing karigar. It converts cast ingots into usable sheet and wire, and the quality of every chain, bangle and setting you make downstream is limited by how flat, how parallel, and how burnish-free its rollers are. Picking the wrong mill is one of the most expensive mistakes a new jeweller makes, because an under-specified mill cracks edges, work-hardens metal unevenly, and silently costs you grams of gold on every pass.</p>
      <p>This buyer's guide walks you through every spec that actually matters in an Indian workshop setting, with direct recommendations from the Dinanath & Sons bench inventory in Maliwara, Chandni Chowk.</p>

      <h3>1. Roller Width — Match It to Your Daily Workload</h3>
      <p>Roller width determines the maximum sheet you can roll in a single pass. Most Indian bench jewellers get 90% of their work done with a <strong>3-inch (76 mm) mill</strong>, which is the sweet spot for gold chain stock, bangle strips, and setting bezels. Larger 4" and 5" mills are strictly for bullion houses and bangle wholesalers handling kilo-scale silver.</p>
      <ul>
        <li><strong>2" (50 mm):</strong> Hobby, repair bench, finger-ring stock only.</li>
        <li><strong>3" (76 mm):</strong> Standard manufacturing — see the <a href="/shop/3-rolling-mill-machine-tar-patti-machine-for-gold-silver-jewellery-wire-sheet-metal-forming-tool-durable-heavy-duty-multicolour-8989" class="text-[#966E2E] font-semibold underline">3" Combination Tar Patti Machine</a>. Most profitable size for a small-to-mid workshop.</li>
        <li><strong>4-5"+:</strong> Wholesale bullion, tola bar reduction, heavy silverware.</li>
      </ul>

      <h3>2. Combination vs Flat-Only Rollers</h3>
      <p>A <strong>combination mill</strong> has one half of the roller cut with square and half-round grooves for wire drawing, and the other half left flat for sheet. In an Indian workshop where the same karigar handles chain, bezel and findings, the combination layout is almost always the right call — it replaces two separate machines and saves bench space. A flat-only mill only makes sense when you're producing one product at scale (e.g. only silver sheet for export).</p>

      <h3>3. Gear Ratio — The Silent Yield Killer</h3>
      <p>The gear ratio decides how much mechanical advantage the handle gives you on each turn. Cheap unbranded mills ship with 1:4 ratios that feel smooth empty but stall the moment you load a 2mm gold strip, forcing you to make more passes with smaller reductions — which cold-works the metal and causes edge cracks. Insist on <strong>1:5 or 1:6 reduction gearing</strong> with hardened steel gears (not cast iron). You'll feel the difference the first time you roll a 14kt alloy strip.</p>

      <h3>4. Roller Hardness — HRC 60+ Is Non-Negotiable</h3>
      <p>Rollers below HRC 60 pick up metal transfer within weeks, leaving a permanent "memory mark" on every sheet you roll afterwards. Hardened tool-steel rollers (HRC 62-64) are the industry standard. Avoid the extremely cheap mills flooding wholesale markets — they use chrome-plated mild steel that peels within months.</p>

      <h3>5. Manual, Geared or Motorised?</h3>
      <p>For a one-bench karigar, a <strong>geared manual mill</strong> is the right tool — you feel the metal, you control the reduction, and there's nothing to break. A motorised mill only pays off once you're rolling more than 2 kg of silver a day, and it introduces belt tension, motor alignment and safety concerns.</p>

      <h3>Maintenance Checklist After Purchase</h3>
      <ul>
        <li>Wipe rollers dry after every session and coat with a thin film of 3-in-1 machine oil.</li>
        <li>Never roll ferrous metal, pickled stock, or metal with embedded investment grit — one pass with grit and the rollers are permanently scored.</li>
        <li>Grease the gearbox fittings every quarter.</li>
        <li>Check roller parallelism with a feeler gauge annually; a 0.05mm gap difference ruins sheet stock.</li>
      </ul>

      <h3>What You Should Budget</h3>
      <p>A workshop-grade 3" combination mill from a reputable Indian supplier runs ₹25,000-₹55,000 depending on gear ratio and roller spec. Anything under ₹15,000 is a hobby-grade import and will cost you more in lost yield within a year than you saved on purchase.</p>

      <blockquote>"Buy the best rolling mill you can afford on day one — it's the only workshop tool whose precision directly compounds into every product you'll make for the next 20 years."</blockquote>

      <p>Visit our <a href="/shop/category/machines" class="text-[#966E2E] font-semibold underline">Machines catalog</a> or contact our Maliwara, Chandni Chowk store for in-person demos on current stock.</p>
    `,
    date: "Dec 12, 2026",
    author: "Dinanath Technical Editorial Team",
    authorRole: "Workshop Equipment Specialist",
    image: "https://images.unsplash.com/photo-1518544801976-3e188ea35e83?q=80&w=2000&auto=format&fit=crop",
    category: "Guides",
    readTime: "8 min read",
    tags: ["Rolling Mill", "Tar Patti", "Buying Guide", "Machinery", "India"]
  },
  {
    id: "jewellery-micromotor-vs-flex-shaft",
    title: "Jewellery Micromotor vs Flexible Shaft: Which One Should You Actually Buy?",
    excerpt: "A side-by-side comparison of brushless micromotors and traditional hanging flex-shaft machines — torque, maintenance cost, bench ergonomics and ROI for Indian karigars.",
    content: `
      <p>Walk into any jewellery workshop in Chandni Chowk and you'll see two kinds of rotary tool on the bench: a compact brushless micromotor sitting next to the polishing wheel, or an older Foredom-style hanging motor with a long flexible shaft swinging from a hook above. Both can do the same jobs — bur cutting, seat finishing, filing, polishing — but they cost very different money and age very differently. Here's how to decide which one is right for your bench.</p>

      <h3>The Short Version</h3>
      <ul>
        <li><strong>Pick a brushless micromotor if:</strong> You do fine setting, pavé seats, intricate carving, or you want a "turn it on and forget it for 5 years" tool.</li>
        <li><strong>Pick a flex-shaft hang-up motor if:</strong> You run a polishing-heavy production bench, do heavy grinding of findings, or you already own expensive #30 handpieces.</li>
      </ul>

      <h3>Torque: Where Most Buyers Guess Wrong</h3>
      <p>RPM gets all the marketing attention, but <strong>torque at low speeds</strong> is what decides whether a tool can take a diamond seat without stalling. A quality micromotor like the <a href="/shop/marathon-m4-lab-micromotor-4222" class="text-[#966E2E] font-semibold underline">Marathon M4</a> or Saeshin Strong 204 delivers 5-7 N·cm of torque right from 1,000 RPM — enough to carve 22kt gold without the bur grabbing. A standard flex-shaft needs to spin above 15,000 RPM before it delivers comparable torque, which means more heat buildup, more vibration, and more risk of the bur walking on a hard setting.</p>

      <h3>Vibration and Hand Fatigue</h3>
      <p>Micromotor handpieces weigh 150-180g with the cord inside. A flex-shaft handpiece weighs 400g+ with a 1-metre cable hanging off the back. After eight hours at the bench, that difference translates directly into shoulder and wrist fatigue. If you're setting stones all day, the micromotor is objectively easier on your body.</p>

      <h3>Maintenance and Lifespan</h3>
      <p>Flex-shafts have one weak point: the inner shaft itself. It's a replaceable consumable that typically lasts 12-18 months in daily use before it kinks or snaps. A good brushless micromotor has no brushes to change, no shaft to replace, and runs cool enough to go 5-7 years before any bearing service.</p>

      <p>On the flip side, when a micromotor's control box dies, the whole unit is down until a service agent sees it. A flex-shaft can keep running with a ₹200 replacement shaft bought the same morning from Chandni Chowk.</p>

      <h3>Pairing Advice</h3>
      <p>Most profitable workshops we outfit end up with <em>both</em>: a precision micromotor for setting and detail work, plus a <a href="/shop/foredom-machine-hang-up-flexible-shaft-machine-for-multipurpose-task-carving-cutting-grinding-sanding-polishing-and-craft-work-professional-rotary-tool-with-variable-speed-contro-5584" class="text-[#966E2E] font-semibold underline">Foredom-style hang-up flex machine</a> dedicated to buffing and mounted polishing wheels. Keep them on separate benches — abrasive compound from the polishing side will destroy a micromotor's chuck in days if cross-contaminated.</p>

      <h3>Essential Accessories Either Way</h3>
      <ul>
        <li>Tungsten carbide burs in the common 1-5mm range (round, cylindrical, inverted cone).</li>
        <li>Collets in #30 (standard) and #44 (fine) sizes.</li>
        <li>A foot pedal controller — never run on the manual dial for seat cutting.</li>
      </ul>

      <h3>Budget Benchmarks</h3>
      <p>A workshop-grade brushless micromotor set with handpiece and pedal lands around ₹14,000-₹35,000. A new Foredom-equivalent hang-up motor with #30 handpiece sits at ₹12,000-₹22,000. Avoid unbranded 1,500-rupee rotary tools — the chucks run eccentric and ruin burs and gem seats alike.</p>

      <p>See our full <a href="/shop/category/machines" class="text-[#966E2E] font-semibold underline">rotary tools catalog</a> or walk into our Maliwara storefront for a hands-on trial on both styles before you commit.</p>
    `,
    date: "Dec 10, 2026",
    author: "Dinanath Technical Editorial Team",
    authorRole: "Rotary Tools Specialist",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=2000&auto=format&fit=crop",
    category: "Technical",
    readTime: "7 min read",
    tags: ["Micromotor", "Flex Shaft", "Foredom", "Rotary Tools", "Buying Guide"]
  },
  {
    id: "jewellery-soldering-complete-guide",
    title: "The Complete Guide to Jewellery Soldering: Flux, Flame and Finish",
    excerpt: "From suhaga and liquid borax to butane micro-torches and LPG heating burners — a step-by-step guide to clean, strong, firescale-free joints on gold and silver.",
    content: `
      <p>Soldering is where most apprentice goldsmiths quietly lose money. A pinhole in a bezel, a firescale shadow under the enamel, or a cracked kada joint sent back from the customer — all of it traces back to one of three things: the wrong flux, the wrong flame, or the wrong metal prep. Master those three and your scrap rate drops to almost zero.</p>

      <h3>Step 1: Metal Prep — The Invisible Step That Decides Everything</h3>
      <p>Solder will not flow onto an oxide layer, grease, pickle residue, or polishing compound. Before you even light the torch:</p>
      <ul>
        <li>Pickle the joint area in warm sodium bisulphate solution for 2-3 minutes.</li>
        <li>Rinse and scrub with a brass brush and soapy water.</li>
        <li>Dry thoroughly. Any moisture turns to steam under the flame and blows the flux off the joint.</li>
      </ul>

      <h3>Step 2: Choose the Right Flux</h3>
      <p>Flux has one job — keep oxygen off the joint while it heats to flow temperature. In Indian workshops the standard choices are:</p>
      <ul>
        <li><strong>Solid Borax (Suhaga Goti):</strong> The classic. Rub a <a href="/shop/suhaga-goti-khaar-goti-2749" class="text-[#966E2E] font-semibold underline">Suhaga Goti</a> on a slate with water to make a paste. Ideal for gold and silver filigree where you need thick coverage and slow burn-off.</li>
        <li><strong>Liquid Soldering Flux:</strong> <a href="/shop/liquid-suhaga-for-jewellery-soldering-9823" class="text-[#966E2E] font-semibold underline">Liquid suhaga</a> or <a href="/shop/dinanath-s-brand-soldering-liquid-2643" class="text-[#966E2E] font-semibold underline">Dinanath Brand Soldering Liquid</a> is pre-mixed, easier to apply with a brush, and perfect for production work where consistency matters.</li>
        <li><strong>Boric Acid + Alcohol Dip:</strong> A separate firescale-prevention dip applied before the solder flux. Mandatory on karat gold to stop firescale shadows.</li>
      </ul>

      <h3>Step 3: Match the Flame to the Job</h3>
      <p>The single most common error at Indian benches is using a torch that's too small. If you can't raise the whole joint to flow temperature in under 30 seconds, the flux burns out before the solder flows and you get a cold joint.</p>
      <ul>
        <li><strong>Butane micro-torch:</strong> Tiny work only — chain repair, ear-post attachments. Use a <a href="/shop/dinanath-portable-gas-torch-gun-automatic-8062" class="text-[#966E2E] font-semibold underline">Dinanath Automatic Gas Torch</a> for clean ignition and a focused pin flame.</li>
        <li><strong>LPG + air hand torch:</strong> The daily workhorse for rings, pendants, and medium bangles.</li>
        <li><strong>LPG + oxygen heating burner:</strong> For heavy kadas, bangles and signet rings, a <a href="/shop/dinanath-s-lpg-heating-torch-burners-5534" class="text-[#966E2E] font-semibold underline">Dinanath LPG Heating Torch Burner</a> delivers the broad bushy flame you need to bring a 30g piece to temperature evenly.</li>
        <li><strong>Laser flame or multi-point torch:</strong> For bridal sets and multi-stage soldering where you need to shield existing joints.</li>
      </ul>

      <h3>Step 4: Solder Selection</h3>
      <p>Always use solder one karat <em>below</em> your working metal and as close to the parent alloy colour as possible. For 22kt work, use 20kt solder. For sterling, use "medium" silver solder for the first joint and "easy" for subsequent joints on the same piece — this prevents re-flowing earlier seams.</p>

      <h3>Step 5: Pickling and Finish</h3>
      <p>After soldering, quench and pickle immediately in a warm sodium bisulphate bath. Never put hot steel binding wire into the pickle — it contaminates the solution and copper-plates every piece you drop in next. For silver, a 10-minute brush with <a href="/shop/tik-tak-silver-cleaner-9990" class="text-[#966E2E] font-semibold underline">Tik Tak Silver Cleaner</a> removes any residual firescale.</p>

      <h3>Common Soldering Problems — Instant Diagnosis</h3>
      <table style="border-collapse:collapse;width:100%;margin:12px 0;">
        <thead>
          <tr style="background:#FAF9F5;">
            <th style="border:1px solid #E8E2D5;padding:8px;text-align:left;">Symptom</th>
            <th style="border:1px solid #E8E2D5;padding:8px;text-align:left;">Cause</th>
          </tr>
        </thead>
        <tbody>
          <tr><td style="border:1px solid #E8E2D5;padding:8px;">Solder balls up and rolls off</td><td style="border:1px solid #E8E2D5;padding:8px;">Joint not hot enough / flux burned out</td></tr>
          <tr><td style="border:1px solid #E8E2D5;padding:8px;">Dark shadow around the joint</td><td style="border:1px solid #E8E2D5;padding:8px;">Firescale — boric acid prep skipped</td></tr>
          <tr><td style="border:1px solid #E8E2D5;padding:8px;">Pinhole in the seam</td><td style="border:1px solid #E8E2D5;padding:8px;">Trapped steam, over-heated flux, or grease residue</td></tr>
          <tr><td style="border:1px solid #E8E2D5;padding:8px;">Joint re-melts next solder step</td><td style="border:1px solid #E8E2D5;padding:8px;">Wrong solder grade — used Hard where Easy was needed</td></tr>
        </tbody>
      </table>

      <h3>Starter Soldering Kit (₹5,000-₹8,000 Range)</h3>
      <p>For a new karigar setting up their first bench: one <a href="/shop/dinanath-portable-gas-torch-gun-manual-1562" class="text-[#966E2E] font-semibold underline">Manual Gas Torch Gun</a>, one <a href="/shop/asbestoss-sheet-joint-per-kg-1444" class="text-[#966E2E] font-semibold underline">asbestos soldering sheet</a>, a jar of suhaga goti, liquid flux, boric acid and alcohol, plus a pickle pot and brass tweezers. That's enough to solder clean joints from day one.</p>

      <p>Explore our full <a href="/shop/category/chemicals" class="text-[#966E2E] font-semibold underline">Chemicals & Soldering catalog</a> or stop into the Maliwara store for solder-grade advice on your current alloy.</p>
    `,
    date: "Dec 8, 2026",
    author: "Dinanath Technical Editorial Team",
    authorRole: "Soldering & Metallurgy Specialist",
    image: "https://images.unsplash.com/photo-1544376664-80b17f09d399?q=80&w=2000&auto=format&fit=crop",
    category: "Technical",
    readTime: "9 min read",
    tags: ["Soldering", "Suhaga", "Borax", "Torch", "Flux", "Firescale"]
  },
  {
    id: "jewellery-workshop-setup-cost-india",
    title: "How Much Does It Cost to Set Up a Jewellery Workshop in India? (2026 Breakdown)",
    excerpt: "A transparent, itemised breakdown of what it actually costs to open a bench-ready goldsmith workshop in India — from ₹85,000 for a one-karigar bench to ₹8 lakhs for a small manufacturing unit.",
    content: `
      <p>One of the most common questions we get at our Chandni Chowk storefront is: <em>"Sir, mujhe apna workshop set karna hai — kitna paisa lagega?"</em> ("I want to set up my own workshop — how much will it cost?")</p>

      <p>The honest answer is: it depends on <strong>how much you plan to make per month</strong>. A single-karigar repair bench and a 5-bench manufacturing unit are two different businesses with two different budgets. Here is a transparent, itemised breakdown based on what our customers actually spend in 2026.</p>

      <h3>Tier 1: Solo Karigar Bench (₹85,000 - ₹1,25,000)</h3>
      <p>For a one-person operation doing repairs, resizing, custom orders and small manufacturing — typical setup for a family karigar operating from home or a rented 100 sqft shop.</p>
      <ul>
        <li>Workbench with jeweller's apron & arm-skin: ₹8,000</li>
        <li>Basic micromotor + burs + collets: ₹14,000 — see the <a href="/shop/marathon-m4-lab-micromotor-4222" class="text-[#966E2E] font-semibold underline">Marathon M4 Micromotor</a></li>
        <li>3" manual rolling mill: ₹28,000 — see <a href="/shop/3-rolling-mill-machine-tar-patti-machine-for-gold-silver-jewellery-wire-sheet-metal-forming-tool-durable-heavy-duty-multicolour-8989" class="text-[#966E2E] font-semibold underline">Tar Patti Machine</a></li>
        <li>Soldering torch + LPG cylinder + burner: ₹5,500</li>
        <li>Hand tool set (pliers, nippers, tweezers, files): ₹6,000</li>
        <li>Casting flask + crucible + suhaga + boric acid: ₹3,500</li>
        <li>Ring mandrel, bangle mandrel, mallet, hammer set: ₹4,500</li>
        <li>10x eye loupe, kasauti stone, acid testing kit: ₹1,800</li>
        <li>Buffing motor + wheels + rouge compound: ₹7,500</li>
        <li>Chemicals, pickle, cleaning solutions (3-month stock): ₹3,000</li>
      </ul>

      <h3>Tier 2: Small Manufacturing Unit — 3 Benches (₹3,50,000 - ₹5,00,000)</h3>
      <p>For a karkhana style operation producing chains, bangles, rings and findings at modest volume. Adds casting capability and parallel bench operation.</p>
      <ul>
        <li>3 workbenches fully equipped (as above × 3): ₹2,25,000</li>
        <li>Vacuum wax injector: ₹45,000 — see <a href="/shop/auto-clamp-wax-injector-with-vaccum-pump-0837" class="text-[#966E2E] font-semibold underline">Auto Clamp Wax Injector</a></li>
        <li>Manual casting machine: ₹55,000 — see <a href="/shop/2-in-1-manual-casting-machine-2939" class="text-[#966E2E] font-semibold underline">2-in-1 Casting Machine</a></li>
        <li>Investment, wax, flasks & sprue formers: ₹8,000</li>
        <li>Magnetic polishing machine: ₹32,000 — see <a href="/shop/magnetic-polishing-machine-0743" class="text-[#966E2E] font-semibold underline">Magnetic Polisher</a></li>
        <li>Ultrasonic cleaner + steamer: ₹22,000</li>
        <li>Digital gold tester + weighing scale (0.001g): ₹18,000</li>
        <li>Exhaust hood + fire-safety setup: ₹15,000</li>
      </ul>

      <h3>Tier 3: Full Manufacturing Workshop — 5+ Benches (₹7,00,000 - ₹12,00,000)</h3>
      <p>For a serious manufacturing brand producing bridal collections, hallmarked ranges, or export orders. Adds laser welding, induction melting and quality-control instruments.</p>
      <ul>
        <li>5 fully equipped benches + supervisor station: ₹5,50,000</li>
        <li>Induction melting furnace: ₹1,20,000</li>
        <li>Laser welder (entry-level): ₹2,50,000</li>
        <li>Centrifugal casting unit: ₹75,000</li>
        <li>XRF gold purity tester: ₹1,25,000</li>
        <li>Rhodium plating station: ₹35,000</li>
        <li>Hallmarking liaison setup + BIS consultant: ₹50,000</li>
      </ul>

      <h3>Operating Costs You Shouldn't Forget</h3>
      <ul>
        <li><strong>Working capital for gold stock:</strong> At current rates, keep at least 100g-250g of 22kt stock on hand per active karigar.</li>
        <li><strong>Electricity:</strong> Manufacturing units typically see ₹4,000-₹8,000 monthly bills, higher if using induction melting.</li>
        <li><strong>Consumables:</strong> Burs, abrasives, flux, pickle, buffing wheels add up to ₹3,000-₹6,000 per karigar per month.</li>
        <li><strong>BIS Hallmarking licence:</strong> ₹20,000 initial + annual renewal if you want to sell hallmarked jewellery.</li>
        <li><strong>GST registration & compliance:</strong> Mandatory beyond ₹40 lakhs turnover; factor in ₹1,000-₹3,000/month for a CA retainer.</li>
      </ul>

      <h3>Three Hard-Earned Tips Before You Spend</h3>
      <ol>
        <li><strong>Don't over-invest on day one.</strong> A new workshop rarely runs at 60%+ utilisation in the first six months. Start Tier 1 and upgrade machinery against actual order flow, not optimism.</li>
        <li><strong>Buy from suppliers who demo on your bench.</strong> Any reputable Chandni Chowk supplier (us included) will let you test the mill, micromotor and torch in-store before paying. If they won't, walk away.</li>
        <li><strong>Factor in two senior karigar salaries</strong> as unrecoverable working capital — skilled hands make or break margins far more than equipment choice.</li>
      </ol>

      <p>For a personalised quote on Tier 1, 2 or 3 workshop kits — including delivery and in-store commissioning across India — reach us at <a href="/contact" class="text-[#966E2E] font-semibold underline">info@dinanathandsons.com</a> or visit our Maliwara, Chandni Chowk storefront.</p>
    `,
    date: "Dec 5, 2026",
    author: "Dinanath Advisory Desk",
    authorRole: "Workshop Setup & Trade Consultant",
    image: "https://images.unsplash.com/photo-1600003263720-95b45a4035d5?q=80&w=2000&auto=format&fit=crop",
    category: "Business",
    readTime: "10 min read",
    tags: ["Workshop Setup", "Business", "Cost Breakdown", "India", "Goldsmith"]
  },
  {
    id: "how-to-test-gold-purity",
    title: "How to Test Gold Purity at the Counter: Kasauti Stone, Acid, Electronic and XRF Methods Compared",
    excerpt: "Every jeweller needs a reliable gold testing protocol. Here's how the kasauti-and-acid method, electronic probes and XRF analysers really compare on accuracy, cost and speed.",
    content: `
      <p>Every piece of gold that crosses your counter — whether a customer's old bangle for exchange, a karigar's finished order, or a wholesale bar from a refiner — has to be tested. Get it wrong and you either refuse clean gold (losing the customer) or accept underkarat gold (losing money on every gram). This guide walks through the four testing methods actually used in Indian jewellery shops in 2026, with honest notes on when each one is enough and when it isn't.</p>

      <h3>Method 1: Kasauti Stone + Nitric Acid (The Classical Standard)</h3>
      <p>Used in India for centuries and still the daily workhorse at most retail counters. The <a href="/shop/black-kasauti-gold-testing-stone-medium-size-1414" class="text-[#966E2E] font-semibold underline">Black Kasauti Testing Stone</a> is a fine-grained basalt slate; you rub the suspect gold on it to leave a streak, then apply graded acids to compare streak reactions against reference karat needles.</p>
      <ul>
        <li><strong>Accuracy:</strong> ±1-2 karat in experienced hands.</li>
        <li><strong>Cost per test:</strong> Negligible (₹2-3 of acid).</li>
        <li><strong>Equipment cost:</strong> ₹500-₹1,500 for stone + acid set.</li>
        <li><strong>Best for:</strong> Daily counter testing, exchange assessment, karigar quality check.</li>
        <li><strong>Limitations:</strong> Cannot detect sophisticated core-plated fakes (tungsten core, gold shell).</li>
      </ul>
      <p>We stock the kasauti in <a href="/shop/black-kasauti-gold-testing-stone-small-size-3233" class="text-[#966E2E] font-semibold underline">small</a>, <a href="/shop/black-kasauti-gold-testing-stone-medium-size-1414" class="text-[#966E2E] font-semibold underline">medium</a> and <a href="/shop/black-kasauti-gold-testing-stone-big-size-9772" class="text-[#966E2E] font-semibold underline">big</a> sizes — big stones are preferred by counters that run many simultaneous tests so streaks don't overlap.</p>

      <h3>Method 2: Electronic Gold Testers (The Convenience Choice)</h3>
      <p>Hand-held electronic probes measure the electrochemical conductivity of the surface. Touch the probe to the gold, apply the companion gel, read karat on the LCD.</p>
      <ul>
        <li><strong>Accuracy:</strong> ±1 karat on solid gold, unreliable on hollow or plated items.</li>
        <li><strong>Cost per test:</strong> ~₹1 (gel consumption).</li>
        <li><strong>Equipment cost:</strong> ₹8,000-₹22,000.</li>
        <li><strong>Best for:</strong> Fast screening at busy exchange counters where kasauti is too slow.</li>
        <li><strong>Limitations:</strong> Measures surface only — easily fooled by thick plating. Needs annual probe recalibration.</li>
      </ul>

      <h3>Method 3: XRF (X-Ray Fluorescence) Spectrometer — The Lab Standard</h3>
      <p>XRF instruments bombard the sample with low-energy X-rays and measure the fluorescence spectrum emitted — giving a full composition readout including gold, silver, copper, zinc and trace elements. This is what BIS hallmarking centres use.</p>
      <ul>
        <li><strong>Accuracy:</strong> ±0.1-0.3 karat, with full alloy breakdown.</li>
        <li><strong>Cost per test:</strong> Essentially zero after purchase.</li>
        <li><strong>Equipment cost:</strong> ₹1,25,000-₹6,00,000.</li>
        <li><strong>Best for:</strong> Hallmarking centres, large retailers, refiners, anyone handling &gt; ₹50 lakh/month throughput.</li>
        <li><strong>Limitations:</strong> Reads only the top 10-30 microns — can still be fooled by thick plating on a tungsten or brass core. XRF operators usually combine with a density check or deep file-scratch for valuable pieces.</li>
      </ul>

      <h3>Method 4: Density / Specific Gravity Test (The Anti-Fake Check)</h3>
      <p>Pure gold has a specific gravity of 19.32 g/cm³. Tungsten (the favoured fake core) is 19.25 — close enough that XRF alone cannot distinguish a tungsten bar with gold plating. A simple two-pan jeweller's scale measuring weight in air vs weight suspended in water gives a density figure that catches almost every fake except the most sophisticated.</p>
      <p>Combine density + kasauti + file-scratch and you will catch 99.9% of forgeries without owning an XRF.</p>

      <h3>Recommended Counter Protocol</h3>
      <ol>
        <li><strong>Visual + 10x loupe inspection:</strong> Use a <a href="/shop/dinanaths-jewelers-eye-loupe-18mm-10x-magnification-satin-3541" class="text-[#966E2E] font-semibold underline">10x Jewellers Loupe</a> to check for hallmark, BIS logo, assay-office code, and any solder lines that might hide a core joint.</li>
        <li><strong>Magnet test:</strong> Gold is non-magnetic. A quick pass with a strong magnet rules out iron-filled fakes.</li>
        <li><strong>Density weigh (for pieces &gt; 20g):</strong> Use the Archimedes method on any valuable bar or coin.</li>
        <li><strong>Kasauti + acid streak test:</strong> Final karat confirmation.</li>
        <li><strong>File-scratch on hidden edge (for exchange):</strong> Expose sub-surface metal and re-streak.</li>
      </ol>

      <h3>Starter Testing Kit Under ₹2,500</h3>
      <p>For any retail counter opening in 2026: one medium kasauti stone, a full acid set (18k/22k/24k nitric graded), a 10x triplet loupe, a strong rare-earth magnet, and a standard pan scale. Budget ₹1,800-₹2,500 and you can confidently test 98% of over-the-counter gold within the first week.</p>

      <p>Full testing equipment is available in our <a href="/shop/category/hand-tools" class="text-[#966E2E] font-semibold underline">Hand Tools catalog</a>, or walk into our Maliwara, Chandni Chowk store for a side-by-side demo of all four methods on reference karat samples.</p>
    `,
    date: "Dec 2, 2026",
    author: "Dinanath Advisory Desk",
    authorRole: "Assay & Testing Specialist",
    image: "https://images.unsplash.com/photo-1610375461246-83df859d849d?q=80&w=2000&auto=format&fit=crop",
    category: "Guides",
    readTime: "9 min read",
    tags: ["Gold Testing", "Kasauti", "XRF", "Purity", "Hallmarking"]
  },
  {
    id: "casting-defects-troubleshooting-guide",
    title: "Casting Defects: A Field Guide to Porosity, Shrinkage and Incomplete Fills",
    excerpt: "Every defect in a cast piece is a clue — learn to read porosity, shrinkage cavities, flash and cold fills so you can fix the root cause instead of guessing at the next pour.",
    content: `
      <p>Casting failures are expensive. A single bad flask of 22kt gold can turn ₹2 lakh of raw material into scrap that needs to be re-melted, re-fluxed and re-cast — losing both yield and a full day of karigar time. The good news: every type of casting defect leaves a signature that tells you exactly what went wrong. Learn to read them, and your first-pour yield can climb from 60% to over 95% within a month.</p>

      <h3>Defect 1: Gas Porosity (Small Round Bubbles Throughout)</h3>
      <p><strong>Looks like:</strong> Tiny spherical voids scattered through the casting, visible after you cut and polish a cross-section. Often concentrated in thicker areas.</p>
      <p><strong>Root cause:</strong> Dissolved gas in the melt — usually hydrogen absorbed from damp flux, moist investment, or over-oxidized metal.</p>
      <p><strong>Fix:</strong></p>
      <ul>
        <li>Dry your <a href="/shop/dinanaths-graphite-crucible-1405" class="text-[#966E2E] font-semibold underline">graphite crucible</a> with a torch flame before every pour.</li>
        <li>Use fresh, dry borax (<a href="/shop/suhaga-goti-khaar-goti-2749" class="text-[#966E2E] font-semibold underline">Suhaga Goti</a>) stored in a sealed jar.</li>
        <li>Keep investment flasks in the burnout oven right up to pour time — never let them cool below 450°C.</li>
        <li>Minimise the number of re-melts; each cycle picks up more gas.</li>
      </ul>

      <h3>Defect 2: Shrinkage Cavity (Jagged Internal Void)</h3>
      <p><strong>Looks like:</strong> A single large irregular void, often at the thickest section of the casting or near the sprue. Walls of the void look crystalline and tree-branched.</p>
      <p><strong>Root cause:</strong> Metal froze in the thin sections before the thick sections had enough liquid feed from the sprue. Classic feeder-design failure.</p>
      <p><strong>Fix:</strong></p>
      <ul>
        <li>Thicken the sprue so it stays molten longer than the piece.</li>
        <li>Add feeder sprues to isolated thick lobes.</li>
        <li>Reduce flask temperature by 20-30°C so the piece and sprue freeze more evenly.</li>
      </ul>

      <h3>Defect 3: Incomplete Fill / Cold Shut (Rounded Missing Edges)</h3>
      <p><strong>Looks like:</strong> Fine details (prong tips, filigree edges, lettering) are missing or rounded. Surface has a dull, orange-peel texture.</p>
      <p><strong>Root cause:</strong> Metal was too cold when it entered the mould, or flask temperature was too low to keep thin sections liquid.</p>
      <p><strong>Fix:</strong></p>
      <ul>
        <li>Raise pour temperature 30-50°C above alloy liquidus.</li>
        <li>Raise flask temperature so investment is at 600-700°C for filigree.</li>
        <li>Shorten the path from crucible to flask — pre-heat the transfer route.</li>
        <li>Switch to vacuum-assist casting with equipment like the <a href="/shop/2-in-1-manual-casting-machine-2939" class="text-[#966E2E] font-semibold underline">2-in-1 Manual Casting Machine</a> for intricate designs.</li>
      </ul>

      <h3>Defect 4: Flash / Fins (Thin Metal Veils on the Surface)</h3>
      <p><strong>Looks like:</strong> Paper-thin veils of metal protruding from sharp edges or sprue junctions, usually cracking off during cleanup.</p>
      <p><strong>Root cause:</strong> Investment cracked during burnout — either too fast a ramp, too high a final temperature, or weak investment mix.</p>
      <p><strong>Fix:</strong></p>
      <ul>
        <li>Follow the investment manufacturer's burnout schedule exactly; never shortcut the 150°C and 300°C hold stages.</li>
        <li>Mix investment to the exact water:powder ratio on the bag — thin slurry weakens the final set.</li>
        <li>Don't exceed the max burnout temperature (usually 730°C) — higher temperatures crack the binder.</li>
      </ul>

      <h3>Defect 5: Rough Surface / Investment Inclusions</h3>
      <p><strong>Looks like:</strong> Sandy, pitted or sugary surface texture, sometimes with embedded investment grains visible.</p>
      <p><strong>Root cause:</strong> Investment surface broke down during burnout or was eroded by turbulent metal flow.</p>
      <p><strong>Fix:</strong></p>
      <ul>
        <li>Debubble the investment with vacuum immediately after mixing.</li>
        <li>Spray wax patterns with a surfactant before investing so the investment forms a smooth skin.</li>
        <li>Place sprues at angles that let metal flow smoothly rather than impacting the cavity wall.</li>
      </ul>

      <h3>The Pre-Pour Checklist Every Workshop Should Pin to the Wall</h3>
      <ol>
        <li>Flask burnt-out for the full cycle, held at final temperature for at least 2 hours.</li>
        <li>Crucible dried and pre-heated.</li>
        <li>Fresh borax applied, no moisture visible.</li>
        <li>Alloy weighed, scrap-to-fresh ratio under 50%.</li>
        <li>Pour temperature verified with an optical pyrometer or by experienced eye.</li>
        <li>Flask transferred to machine within 60 seconds of leaving the oven.</li>
      </ol>

      <blockquote>"In casting, every defect is a receipt for a mistake you made 30 minutes ago. Fix the process, not the piece."</blockquote>

      <p>For a full casting setup — flasks, investment, burnout oven guidance, and bench training — browse our <a href="/shop/category/machines" class="text-[#966E2E] font-semibold underline">Machinery catalog</a> or reach us directly at the Maliwara, Chandni Chowk storefront.</p>
    `,
    date: "Nov 28, 2026",
    author: "Dinanath Technical Editorial Team",
    authorRole: "Metallurgy & Casting Specialist",
    image: "https://images.unsplash.com/photo-1518443855757-dfadac7101ae?q=80&w=2000&auto=format&fit=crop",
    category: "Technical",
    readTime: "9 min read",
    tags: ["Casting", "Defects", "Porosity", "Troubleshooting", "Manufacturing"]
  }
];
