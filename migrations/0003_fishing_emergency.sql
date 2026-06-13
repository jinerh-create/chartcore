-- ═══════════════════════════════════════════════
-- Maldives Fishing Grounds & Emergency Stations
-- ═══════════════════════════════════════════════

-- Add fishing grounds as markers (public, verified)
INSERT OR IGNORE INTO markers (id,user_id,name,description,category,lat,lng,color,notes,is_public,is_verified) VALUES
-- Yellowfin Tuna grounds
('mkf001','usr_admin','Banana Reef Tuna Ground','Prime yellowfin tuna trolling area','fishing',4.2750,73.3736,'#26c6da','Best April-October. 30-60kg YFT common. Use lures at 5-8 knots.',1,1),
('mkf002','usr_admin','North Kaafu FAD Zone','Fish aggregating device zone, north Male Atoll','fishing',4.6500,73.4500,'#26c6da','Multiple FADs deployed. Bigeye and yellowfin tuna year-round.',1,1),
('mkf003','usr_admin','Rasdhoo Channel','Deep water channel, excellent wahoo and tuna','fishing',4.2700,72.9900,'#26c6da','Wahoo Nov-Feb. Tuna year-round. Channel current runs strong.',1,1),
('mkf004','usr_admin','Ari Atoll West FAD','Open ocean FAD, big game fishing','fishing',3.8000,72.5500,'#26c6da','Blue marlin spotted regularly. Sailfish Jan-Apr.',1,1),
('mkf005','usr_admin','South Male Channel','Productive wahoo and tuna channel','fishing',3.7800,73.4500,'#26c6da','Wahoo Nov-Mar. Bottom fishing excellent year-round.',1,1),
('mkf006','usr_admin','Vaavu Kandu Fishing','Dogtooth tuna and wahoo channel','fishing',3.3600,73.5500,'#26c6da','Dogtooth tuna 20-40kg. Best Dec-Apr against south current.',1,1),
('mkf007','usr_admin','Fuvahmulah Offshore','Thresher shark and tuna ground','fishing',-0.3500,73.4000,'#26c6da','Tiger and thresher sharks. Dogtooth tuna nearby.',1,1),
('mkf008','usr_admin','Addu Atoll FAD Zone','Southern atoll FAD, productive year-round','fishing',0.5500,73.0500,'#26c6da','Skipjack and yellowfin tuna. Wahoo Nov-Apr.',1,1),
('mkf009','usr_admin','Gaafu Atoll Banks','Deep bank fishing, mixed species','fishing',0.6000,73.3000,'#26c6da','Red snapper and grouper bottom fishing excellent.',1,1),
('mkf010','usr_admin','Male Outer Reef','Reef fishing, snapper and grouper','fishing',4.1200,73.3500,'#26c6da','Jobfish, snapper, grouper. Night fishing excellent.',1,1),
-- Pole & line / bait grounds
('mkf011','usr_admin','Baa Atoll Bait School','Frigate tuna bait school zone','fishing',5.1000,73.0500,'#26c6da','Frigate tuna bait for pole & line. May-Oct.',1,1),
('mkf012','usr_admin','Lhaviyani Tuna Grounds','Pole & line tuna fishing ground','fishing',5.5000,73.4000,'#26c6da','Active pole & line fishing. Skipjack schools.',1,1);

-- Emergency stations (MNDF, Coast Guard, Hospitals)
INSERT OR IGNORE INTO markers (id,user_id,name,description,category,lat,lng,color,notes,contact_info,is_public,is_verified) VALUES
-- MNDF Coast Guard stations
('mke001','usr_admin','MNDF Coast Guard HQ','Maldives National Defence Force Coast Guard Headquarters','emergency',4.1800,73.5150,'#ff1744','VHF Channel 16 · 24hr watch','Tel: +960 333 5100 · VHF Ch 16',1,1),
('mke002','usr_admin','Coast Guard North Station','MNDF Northern Regional Station — Haa Dhaal','emergency',6.6300,73.0700,'#ff1744','Covers Northern atolls (HA, HD, Sh, N, R, Lh)','Tel: +960 650 0199',1,1),
('mke003','usr_admin','Coast Guard Central Station','MNDF Central Station — Laamu','emergency',1.8700,73.5300,'#ff1744','Covers Central atolls (M, F, Dh, Th, L)','Tel: +960 680 0199',1,1),
('mke004','usr_admin','Coast Guard South Station','MNDF Southern Station — Addu','emergency',0.6100,73.1000,'#ff1744','Covers Southern atolls (GDh, GD, Gnv, Seenu)','Tel: +960 689 0199',1,1),
('mke005','usr_admin','MRCC Male','Maritime Rescue Coordination Centre','emergency',4.1750,73.5100,'#ff1744','Primary SAR coordination for Maldives waters','Tel: +960 333 5633 · VHF Ch 16',1,1),

-- Major hospitals with emergency capability
('mke010','usr_admin','ADK Hospital Male','Main private hospital, 24hr emergency & ICU','emergency',4.1740,73.5090,'#ff3b5c','Nearest to Male anchorage. Trauma, cardiac, surgery.','Tel: +960 331 3553',1,1),
('mke011','usr_admin','IGMH Male','Indira Gandhi Memorial Hospital — National referral hospital','emergency',4.1760,73.5080,'#ff3b5c','Main government hospital. Full emergency services.','Tel: +960 333 5335',1,1),
('mke012','usr_admin','Kulhudhuffushi Regional Hospital','Northern regional hospital — Haa Dhaal','emergency',6.6220,73.0690,'#ff3b5c','Emergency, surgery, ICU. Serves northern atolls.','Tel: +960 650 0016',1,1),
('mke013','usr_admin','Thinadhoo Hospital','Southern regional hospital — Gaafu Dhaal','emergency',0.5330,73.0040,'#ff3b5c','Emergency services, surgery.','Tel: +960 684 0016',1,1),
('mke014','usr_admin','Hithadhoo Regional Hospital','Addu regional hospital','emergency',0.6010,73.1030,'#ff3b5c','Emergency, surgery, ICU. Covers southern atolls.','Tel: +960 689 0016',1,1),
('mke015','usr_admin','Fuvahmulah Hospital','Fuvahmulah atoll hospital','emergency',-0.2990,73.4230,'#ff3b5c','Emergency services available.','Tel: +960 686 0016',1,1),

-- Maldives Police maritime posts
('mke020','usr_admin','Male Police Sea Post','Maldives Police Service — Marine Unit','emergency',4.1720,73.5200,'#ff8c00','VHF Channel 16','Tel: +960 119',1,1),
('mke021','usr_admin','Addu Police Sea Post','Police Marine Unit — Addu Atoll','emergency',0.6050,73.1010,'#ff8c00','VHF Channel 16','Tel: +960 119',1,1);
