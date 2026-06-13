-- ══════════════════════════════════════════════════════
-- Maldives Islands, Atolls, Resorts, Dive Sites, Surf Spots
-- ══════════════════════════════════════════════════════

-- ── Inhabited Islands ─────────────────────────────────
INSERT OR IGNORE INTO mv_islands (id,name,atoll,atoll_code,lat,lng,island_type,population,has_harbor,has_fuel,has_airport,has_hospital) VALUES
-- North Male Atoll (Kaafu)
('mv001','Male','North Male','K',4.1748,73.5089,'inhabited',215000,1,1,1,1),
('mv002','Hulhumale','North Male','K',4.2139,73.5400,'inhabited',65000,1,1,0,0),
('mv003','Maafushi','North Male','K',3.9319,73.4909,'inhabited',3000,1,0,0,0),
('mv004','Guraidhoo','North Male','K',3.8610,73.4647,'inhabited',1200,1,1,0,0),
('mv005','Himmafushi','North Male','K',4.3019,73.4858,'inhabited',1800,0,0,0,0),
('mv006','Kaashidhoo','North Male','K',4.9758,73.4672,'inhabited',1500,1,1,0,0),
('mv007','Gaafaru','North Male','K',4.6583,73.5028,'inhabited',900,0,0,0,0),
('mv008','Thulusdhoo','North Male','K',4.3792,73.5486,'inhabited',1400,0,1,0,0),
('mv009','Dhiffushi','North Male','K',4.3986,73.5633,'inhabited',1100,0,0,0,0),

-- South Male Atoll (Kaafu South)
('mv010','Mahibadhoo','South Male','K',3.7555,73.4720,'inhabited',1600,1,1,0,0),
('mv011','Gulhi','South Male','K',3.8861,73.4394,'inhabited',900,0,0,0,0),
('mv012','Bodufolhudhoo','South Male','K',3.8250,73.3972,'inhabited',700,0,0,0,0),

-- Ari Atoll (Alif Alif & Alif Dhaal)
('mv020','Rasdhoo','North Ari','AA',4.2636,72.9986,'inhabited',1300,1,1,0,0),
('mv021','Feridhoo','North Ari','AA',3.8642,72.9261,'inhabited',600,0,0,0,0),
('mv022','Maalhos','North Ari','AA',3.9911,72.9261,'inhabited',600,0,0,0,0),
('mv023','Thoddoo','North Ari','AA',4.4869,72.9944,'inhabited',1400,0,0,0,0),
('mv024','Ukulhas','North Ari','AA',4.0908,73.0378,'inhabited',1000,0,0,0,0),
('mv025','Mathiveri','North Ari','AA',4.1783,72.9839,'inhabited',700,0,0,0,0),
('mv026','Mahibadhoo','South Ari','AD',3.7555,72.9650,'inhabited',2200,1,1,0,1),
('mv027','Maamigili','South Ari','AD',3.6669,72.8356,'inhabited',1900,1,1,1,0),
('mv028','Dhangethi','South Ari','AD',3.4803,72.8875,'inhabited',1300,0,0,0,0),
('mv029','Dhidhdhoo','South Ari','AD',3.5531,72.8744,'inhabited',700,0,0,0,0),

-- Vaavu Atoll
('mv030','Felidhoo','Vaavu','V',3.4119,73.5225,'inhabited',900,1,1,0,0),
('mv031','Thinadhoo','Vaavu','V',3.3564,73.4483,'inhabited',500,0,0,0,0),
('mv032','Keyodhoo','Vaavu','V',3.3697,73.5214,'inhabited',600,0,0,0,0),

-- Baa Atoll
('mv040','Eydhafushi','Baa','B',5.1028,73.0714,'inhabited',3100,1,1,0,1),
('mv041','Thulhaadhoo','Baa','B',5.1256,73.0039,'inhabited',1900,0,0,0,0),
('mv042','Dharavandhoo','Baa','B',5.1069,73.1294,'inhabited',1700,0,1,1,0),
('mv043','Maalhos','Baa','B',5.0783,72.9672,'inhabited',1400,0,0,0,0),
('mv044','Kendhoo','Baa','B',5.1569,72.9981,'inhabited',1000,0,0,0,0),
('mv045','Fehendhoo','Baa','B',5.1011,72.9011,'inhabited',700,0,0,0,0),

-- Lhaviyani Atoll
('mv050','Naifaru','Lhaviyani','Lh',5.4411,73.3678,'inhabited',4200,1,1,0,0),
('mv051','Hinnavaru','Lhaviyani','Lh',5.5025,73.3600,'inhabited',3100,0,1,1,0),
('mv052','Olhugiri','Lhaviyani','Lh',5.5469,73.3025,'inhabited',900,0,0,0,0),

-- Noonu Atoll
('mv060','Manadhoo','Noonu','N',5.7678,73.4025,'inhabited',2100,1,1,0,0),
('mv061','Holhudhoo','Noonu','N',5.7217,73.3608,'inhabited',1100,0,0,0,0),
('mv062','Velidhoo','Noonu','N',5.6369,73.3258,'inhabited',800,0,0,0,0),

-- Raa Atoll
('mv070','Ungoofaaru','Raa','R',5.6669,73.0336,'inhabited',2500,1,1,1,1),
('mv071','Rasgetheemu','Raa','R',5.7883,73.0983,'inhabited',1400,0,0,0,0),
('mv072','Fainu','Raa','R',5.7278,72.9819,'inhabited',700,0,0,0,0),

-- Haa Alif Atoll
('mv080','Dhidhdhoo','Haa Alif','HA',6.8856,73.1225,'inhabited',3200,1,1,1,1),
('mv081','Kelaa','Haa Alif','HA',7.0758,72.9761,'inhabited',2100,0,0,0,0),
('mv082','Utheemu','Haa Alif','HA',7.0011,72.9408,'inhabited',1200,0,0,0,0),

-- Haa Dhaal Atoll
('mv090','Kulhudhuffushi','Haa Dhaal','HD',6.6228,73.0694,'inhabited',9200,1,1,1,1),
('mv091','Nolhivaranfaru','Haa Dhaal','HD',6.7525,73.1111,'inhabited',1900,0,0,0,0),
('mv092','Vaikaradhoo','Haa Dhaal','HD',6.7650,73.1475,'inhabited',1700,0,0,0,0),

-- Shaviyani Atoll
('mv100','Funadhoo','Shaviyani','Sh',6.1650,73.2814,'inhabited',2400,1,1,0,0),
('mv101','Maroshi','Shaviyani','Sh',6.0656,73.3444,'inhabited',1200,0,0,0,0),

-- Meemu Atoll
('mv110','Muli','Meemu','M',2.9175,73.5725,'inhabited',2100,1,1,0,0),
('mv111','Dhiggaru','Meemu','M',3.0050,73.6033,'inhabited',1400,0,0,0,0),

-- Faafu Atoll
('mv120','Nilandhoo','Faafu','F',2.8278,73.0469,'inhabited',1400,1,1,0,0),

-- Dhaalu Atoll
('mv130','Kudahuvadhoo','Dhaalu','Dh',2.6711,72.8914,'inhabited',3600,1,1,1,1),
('mv131','Meedhoo','Dhaalu','Dh',2.7425,72.9597,'inhabited',1200,0,0,0,0),

-- Thaa Atoll
('mv140','Veymandoo','Thaa','Th',2.1875,73.0989,'inhabited',2900,1,1,1,0),
('mv141','Guraidhoo','Thaa','Th',2.1019,73.2411,'inhabited',2100,0,0,0,0),

-- Laamu Atoll
('mv150','Fonadhoo','Laamu','L',1.8297,73.5003,'inhabited',3300,1,1,1,1),
('mv151','Maavah','Laamu','L',1.9869,73.4883,'inhabited',2300,0,0,0,0),
('mv152','Gan','Laamu','L',1.8678,73.5311,'inhabited',5200,1,1,0,0),

-- Gaafu Alif Atoll
('mv160','Vilingili','Gaafu Alif','GA',0.7228,73.3514,'inhabited',3800,1,1,1,0),
('mv161','Kondey','Gaafu Alif','GA',0.5733,73.4433,'inhabited',1800,0,0,0,0),

-- Gaafu Dhaal Atoll
('mv170','Thinadhoo','Gaafu Dhaal','GD',0.5339,73.0039,'inhabited',12500,1,1,1,1),
('mv171','Hoadedhdhoo','Gaafu Dhaal','GD',0.4789,73.0922,'inhabited',2400,0,0,0,0),

-- Gnaviyani Atoll (Fuvahmulah)
('mv180','Fuvahmulah','Fuvahmulah','Gn',-0.2986,73.4225,'inhabited',12800,1,1,1,1),

-- Addu Atoll (Seenu)
('mv190','Hithadhoo','Addu','S',0.6008,73.1028,'inhabited',17000,1,1,1,1),
('mv191','Feydhoo','Addu','S',0.5928,73.1294,'inhabited',5200,1,0,0,0),
('mv192','Maradhoo','Addu','S',0.5858,73.1525,'inhabited',5400,0,0,0,0),
('mv193','Hulhudhoo','Addu','S',0.5925,73.1814,'inhabited',3800,0,0,0,0),
('mv194','Maradhoo-Feydhoo','Addu','S',0.5881,73.1672,'inhabited',4200,0,0,0,0);

-- ── Resorts ──────────────────────────────────────────
INSERT OR IGNORE INTO mv_islands (id,name,atoll,atoll_code,lat,lng,island_type,has_harbor,has_fuel,has_airport,resort_name,resort_stars) VALUES
('mvr001','Kuda Huraa','North Male','K',4.3283,73.4336,'resort',1,0,0,'Four Seasons Kuda Huraa',5),
('mvr002','Landaa Giraavaru','Baa','B',5.1506,72.9989,'resort',1,0,0,'Four Seasons Landaa Giraavaru',5),
('mvr003','Cocoa Island','South Male','K',3.8989,73.4422,'resort',1,0,0,'Como Cocoa Island',5),
('mvr004','Baros','North Male','K',4.2811,73.4353,'resort',1,0,0,'Baros Maldives',5),
('mvr005','Veligandu','North Ari','AA',4.2811,73.0186,'resort',1,0,0,'Veligandu Island Resort',4),
('mvr006','Kuramathi','North Ari','AA',4.2575,72.9964,'resort',1,0,0,'Kuramathi Island Resort',4),
('mvr007','Centara Grand','South Male','K',3.8994,73.4350,'resort',1,0,0,'Centara Grand Island Resort',5),
('mvr008','Rangali Island','South Ari','AD',3.6628,72.8533,'resort',1,0,0,'Conrad Maldives Rangali Island',5),
('mvr009','Velassaru','South Male','K',3.8847,73.4067,'resort',1,0,0,'Velassaru Maldives',5),
('mvr010','Niyama','South Ari','AD',3.5847,72.9367,'resort',1,0,0,'Niyama Private Islands',5),
('mvr011','Gili Lankanfushi','North Male','K',4.3478,73.3769,'resort',1,0,0,'Gili Lankanfushi',5),
('mvr012','Soneva Fushi','Baa','B',5.1267,73.0153,'resort',1,0,0,'Soneva Fushi',5),
('mvr013','Soneva Jani','Noonu','N',5.7019,73.3203,'resort',1,0,0,'Soneva Jani',5),
('mvr014','Six Senses Laamu','Laamu','L',1.9856,73.5311,'resort',1,0,0,'Six Senses Laamu',5),
('mvr015','Waldorf Astoria','North Male','K',4.2886,73.3661,'resort',1,0,0,'Waldorf Astoria Ithaafushi',5),
('mvr016','One&Only Reethi Rah','North Male','K',4.5486,73.3808,'resort',1,0,0,'One&Only Reethi Rah',5),
('mvr017','Constance Halaveli','North Ari','AA',4.0647,72.9861,'resort',1,0,0,'Constance Halaveli',5),
('mvr018','W Maldives','North Ari','AA',4.1656,72.9733,'resort',1,0,0,'W Maldives',5),
('mvr019','Amilla Fushi','Baa','B',5.0847,72.9019,'resort',1,0,0,'Amilla Maldives',5),
('mvr020','Joali','Raa','R',5.6967,73.0594,'resort',1,0,0,'JOALI Maldives',5);

-- ── Dive Sites ────────────────────────────────────────
INSERT OR IGNORE INTO mv_dive_sites (id,name,atoll,lat,lng,site_type,depth_max,depth_min,current,visibility,description,highlights) VALUES
-- North Male Atoll
('dv001','HP Reef (Rainbow Reef)','North Male',4.4917,73.4533,'thila',30,5,'moderate','excellent','World-class thila dive with dramatic overhangs','Batfish schools, grey reef sharks, napoleon wrasse'),
('dv002','Banana Reef','North Male',4.2750,73.3736,'reef',25,3,'mild','excellent','One of the most famous reefs in the Maldives','Moray eels, surgeonfish, reef sharks, turtles'),
('dv003','Nassimo Thila','North Male',4.5089,73.3786,'thila',30,12,'strong','excellent','Challenging current dive with outstanding marine life','Grey reef sharks, hammerheads, eagle rays'),
('dv004','Rasfari','North Male',4.1472,73.3825,'reef',35,8,'mild','good','Excellent wall dive with caverns','Soldierfish, lobsters, snowflake moray eels'),
('dv005','Okobe Thila','North Male',4.2044,73.3664,'thila',28,10,'moderate','excellent','Beautiful thila with coral formations','Nurse sharks, stingrays, fusiliers'),
('dv006','Manta Point','North Male',4.1636,73.4289,'kandu',20,5,'mild','good','Seasonal manta cleaning station','Manta rays (Dec-Apr), turtles'),
('dv007','Lankan Manta Point','North Male',4.3403,73.3536,'reef',20,5,'mild','excellent','Famous manta cleaning station','Manta rays, white tip reef sharks, turtles'),
('dv008','Kuda Haa','North Male',4.2747,73.3650,'thila',35,8,'strong','good','Dramatic underwater mountain','Grey reef sharks, eagle rays, schools of barracuda'),
-- Ari Atoll
('dv010','Fish Head (Mushimasmingili)','South Ari',3.9556,72.7675,'thila',30,5,'moderate','excellent','World-famous grey reef shark site','Large schools of grey reef sharks year-round'),
('dv011','Maaya Thila','North Ari',4.0156,72.9744,'thila',25,8,'moderate','excellent','Best night dive in the Maldives','Nurse sharks, white tips, spanish dancers'),
('dv012','Broken Rock','North Ari',4.2353,72.9722,'reef',30,8,'mild','excellent','Dramatic underwater canyon','Turtles, moray eels, colourful reef fish'),
('dv013','Moofushi Kandu','South Ari',3.7411,72.8153,'kandu',35,15,'strong','excellent','Channel with strong currents','Grey reef sharks, hammerheads, eagle rays'),
('dv014','Kudarah Thila','South Ari',3.5553,72.9428,'thila',28,10,'strong','excellent','Classic thila with overhangs','Oriental sweetlips, fusiliers, sharks'),
('dv015','Rangali Madivaru','South Ari',3.6631,72.8539,'kandu',30,8,'moderate','excellent','Near Conrad resort, consistent whale sharks','Whale sharks (Dec-May), mantas'),
('dv016','Halaveli Wreck','North Ari',4.1047,72.9800,'wreck',28,10,'mild','good','Japanese fishing vessel wreck','Resident turtle, lionfish, scorpionfish'),
-- Vaavu Atoll
('dv020','Miyaru Kandu','Vaavu',3.3567,73.5478,'kandu',35,15,'strong','excellent','Hammerhead shark dive','Hammerhead sharks, eagle rays, tunas'),
('dv021','Fotteyo Kandu','Vaavu',3.4261,73.5319,'kandu',40,15,'strong','excellent','Famous shark channel','Tiger sharks, hammerheads, grey reef sharks'),
('dv022','Alimathaa Jetty','Vaavu',3.4575,73.5347,'reef',15,3,'mild','good','Famous night dive with nurse sharks','Mass of nurse sharks and stingrays under jetty'),
-- Baa Atoll
('dv030','Hanifaru Bay','Baa',5.1619,72.9681,'kandu',15,3,'mild','excellent','UNESCO biosphere reserve, whale shark snorkelling','Whale sharks and mantas aggregate Jun-Nov'),
('dv031','Dharavandhoo Thila','Baa',5.1478,73.1131,'thila',28,10,'moderate','excellent','Pristine thila dive','Reef sharks, turtles, napoleon wrasse'),
-- Lhaviyani Atoll
('dv040','Fushivaru Thila','Lhaviyani',5.4636,73.4581,'thila',30,8,'moderate','excellent','Top dive site in Lhaviyani','Nurse sharks, turtles, moray eels'),
('dv041','Kureddhoo Express','Lhaviyani',5.5028,73.2675,'kandu',30,15,'strong','excellent','Fast drift dive','Grey reef sharks, tunas, napoleon wrasse'),
-- Fuvahmulah
('dv050','Tiger Shark Alley','Fuvahmulah',-0.2806,73.4050,'kandu',40,15,'strong','excellent','Only place in the world to dive with tiger sharks year-round','Tiger sharks, thresher sharks, oceanic mantas'),
('dv051','Thresher Shark Point','Fuvahmulah',-0.3194,73.4272,'reef',40,20,'moderate','excellent','Rare thresher sharks in shallow water','Thresher sharks, tuna, barracuda'),
-- Addu Atoll
('dv060','British Loyalty Wreck','Addu',0.6347,73.1069,'wreck',33,10,'mild','good','WWII oil tanker wreck','Large wreck with rays, moray eels, grouper'),
('dv061','Manta Point Addu','Addu',0.5869,73.0472,'kandu',20,5,'mild','excellent','Manta cleaning station','Manta rays year-round');

-- ── Surf Spots ────────────────────────────────────────
INSERT OR IGNORE INTO mv_surf_spots (id,name,atoll,lat,lng,wave_type,best_season,level,description) VALUES
('sv001','Cokes','North Male',4.2733,73.4050,'right-hander','March-October','advanced','One of the best right-handers in the Maldives. Hollow and powerful'),
('sv002','Chickens','North Male',4.2814,73.4161,'left-hander','March-October','intermediate','Consistent left-hander, good for intermediate surfers'),
('sv003','Pasta Point','North Male',4.2286,73.4103,'left-hander','March-October','advanced','Perfect left-hander, powerful hollow wave'),
('sv004','Honkys','North Male',4.2531,73.3750,'right-hander','March-October','intermediate','Fun right-hander, less crowded'),
('sv005','Lohi','North Male',4.3047,73.3897,'right-hander','April-October','advanced','Powerful right-hander near Lohi island'),
('sv006','Sultan''s','South Male',3.8950,73.4458,'right-hander','April-October','advanced','Powerful, fast right-hander'),
('sv007','Kandooma Rights','South Male',3.8897,73.4583,'right-hander','March-October','intermediate','Quality right-hander with consistent surf'),
('sv008','Guru''s','South Male',3.8717,73.4394,'left-hander','April-October','advanced','Heavy left-hander for experienced surfers'),
('sv009','Ninjas','South Male',3.8439,73.4289,'right-hander','April-October','intermediate','Fun wave, good for progression'),
('sv010','Cola''s','South Male',3.8164,73.4175,'right-hander','April-October','advanced','Powerful, hollow right-hander'),
('sv011','Jailbreaks','South Male',3.7922,73.4281,'left-hander','April-October','advanced','Fast left-hander with long rides'),
('sv012','Five Islands','North Ari',4.1311,73.0178,'right-hander','April-October','intermediate','Mellow wave, good for intermediates'),
('sv013','Fuvahmulah Point','Fuvahmulah',-0.2917,73.4272,'right-hander','March-October','advanced','Heavy slab wave, not for beginners. Near tiger shark dive');
