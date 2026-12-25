# Jongleerauksen matematiikka

Holding Topology · Julkaistu: 23.12.2026 · amaaov · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

[English](20261221163750_the_mathematics_of_juggling.md) · [Русский](20261221163750_the_mathematics_of_juggling_ru.md) · [Suomi](20261221163750_the_mathematics_of_juggling_fi.md) · [HTML](20261221163750_the_mathematics_of_juggling_fi.html)

---

## 1. Heitosta luvuksi

Minne pallo menee seuraavaksi? Pidä kysymys mielessä. Lopuksi yrität päätellä koko kierroksen kulun kolmesta merkistä paperiliuskalla.

Kierrä yhden pallon ympärille kapea teippi ja ota kaksi muuta palloa. Sauma näkyy siinä, missä teipin päät osuvat päällekkäin. Pian osaat sanoa täsmälleen, milloin merkitty pallo palaa. Pidä saumaa silmällä. Yksi paluuta koskeva kysymys jää auki kaikkien seuraavien laskujen jälkeenkin.

Aloita kaskadista. Laske heitot ääneen nollasta alkaen ja heitä merkitty pallo ensin. Kolmosella toinen käsi lähettää sen takaisin. Kuutosella vuorossa on taas ensimmäinen käsi. Jos joku kuulee viereiseen huoneeseen vain laskusi ja kysyy jakson pituutta, sinulla on jo kolme hyvää vastausta. Ohje toistuu joka iskulla, sama pallo tulee heittovuoroon kolmen iskun välein ja sama pallo samassa kädessä kuuden iskun välein.

### Ruutu jokaiselle iskulle

Piirrä pitkä rivi ruutuja. Numero kertoo, monenko iskun päästä sama pallo tarvitsee seuraavan ruutunsa. Tavallisessa siteswapissa kädet vuorottelevat ja jokaiselle iskulle on yksi ruutu. Kirjoita kaikkiin kolmonen. Voit lopettaa heti ensimmäisen jälkeen, kun sovit, että kirjoitus toistuu loputtomasti kumpaankin suuntaan. Lyhyt ohje on `3`.

Kokeile seuraavaksi kuviota `531`. Lähde nollaruudun viitosesta ja etene viisi ruutua. Päädyt ykköseen ja askelta myöhemmin seuraavaan viitoseen. Merkitty pallo kulkee korkeassa kaaressa toiseen käteen ja palaa nopealla syötöllä. Keskimmäiset kolmoset kuuluvat omalle kiertoradalleen. Valitse alla olevasta kokeesta laskeutumispaikat ja seuraa viivojen kumpaakin päätä.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-6)

Taivuta $p$ ruudun rivi renkaaksi. Numeroi ruudut nollasta lukuun $p - 1$ ja merkitse ruudussa $i$ olevaa korkeutta tunnuksella $h(i)$. Kun kaikki toistot taitetaan päällekkäin, heiton määränpään antaa kuvaus

$$
\pi(i) = (i + h(i)) \bmod p
$$

Kuvion `531` määränpäät ovat järjestyksessä 2, 1, 0. Jokaiseen ruutuun saapuu täsmälleen yksi viiva. Tällaista uudelleenjärjestelyä sanotaan permutaatioksi. Nolla varaa oman ruutunsa tyhjäksi. Kakkonen tuo pallon samaan käteen kahden iskun päästä, ja toistaiseksi voit vain pitää sen kädessä. Ruutu kertoo pallon vuoron. Kiinniotto voi tapahtua jo aiemmin.

Avaa rengas taas suoraksi. Kopiosta $k$ lähtevä heitto päätyy kopioon $k + \left\lfloor \frac{i+h(i)}{p}\right\rfloor$. Määräruudun ainoa edeltäjä kertoo, mitä numeroa käytetään, ja vähennyslaskulla saat lähtökopion numeron. Siksi äärellinen testi toimii äärettömällä suoralla. Jos renkaalla kaksi viivaa tulee samaan ruutuun, lähtökopiot voi aina valita niin, että molemmat pallot tarvitsevat täsmälleen saman iskun.

### Montako palloa kulkee leikkauskohdan yli?

Aseta sormi viimeisen ja ensimmäisen ruudun väliin. Laske kaikki sormen ylittävät viivat. Jos viiva kiertää renkaan kahdesti, laske molemmat kierrokset. Toistuvassa aikataulussa kullakin pallolla on leikkauskohdassa yksi vuoroväli kesken. Myös pito lasketaan. Siirrä sormea ruudun verran. Saapuvan välin tilalle alkaa uusi, joten määrä pysyy samana.

Voit laskea myös toisin. Ruudusta $i$ lähtevä viiva ylittää $h(i)$ väliä. Kun lasket pituudet yhteen, olet laskenut jokaisen pallon kerran jokaisessa $p$ leikkauskohdassa. Jakamalla summan luvulla $p$ saat [keskiarvosäännön](20260819100800_grip_algebra/analysis/lean/Juggling/Siteswap.lean). Renkaalla sama todistus perustuu summien kumoutumiseen. Jokainen määräruutu esiintyy kerran, joten määräruutujen numeroiden summa on sama kuin lähtöruutujen.

$$
b = \frac{1}{p}\sum_{i=0}^{p-1} h(i)
$$

Tekisi mieli jakaa heti ja hakea kaapista oikea määrä palloja. Kokeile jonoa `0022`. Keskiarvo on yksi. Ruudun 2 kakkonen osoittaa suoraan tyhjään ruutuun 0, jonka nolla jo varasi. Kun [55 986 jonosta](20260819100800_grip_algebra/analysis/lean/validation/catalogues.json) tarkistettiin kaikki yhdestä kuuteen numeroa pitkät kirjoitusasut numeroilla 0–5, joukosta löytyi 8 502 virheellistä jonoa, joiden keskiarvo oli kokonaisluku. Pallot ehtii hakea myöhemminkin.

### Kuka heittää seuraavan viitosen?

Palaa kuvioon `531` ja merkitse piste jokaisen teipatulle pallolle kuuluvan viitosen viereen. Kuuteen iskuun mahtuu kaksi viitosta, mutta vain yksi saa pisteen. Kun merkitty pallo matkaa viisi iskua ja palaa yhdessä, toisen pallon täytyy jo aloittaa sama kierros. Kolmoset kolmas pallo hoitaa yksin.

Seuraa yhtä permutaation sykliä lähtöruutuun saakka. Merkitse matkan varrelta laskettua korkeuksien summaa kirjaimella $S$. Iskujen määrä on luvun $p$ monikerta, ja radan jakaa $\frac{S}{p}$ palloa. Ohita nollasyklit. Kun käytät lyhintä kirjoitusasua, kaikkien nimettyjen pallojen ja vuorottelevien käsien jakso on luvun 2 ja positiivisten syklisummien pienin yhteinen jaettava. Lasku koskee pallojen vuoroja. Käsien liike voi toistua jo aiemmin.

Vertaa nyt kuvioita `23456` ja `25364`. Molempiin tarvitaan neljä palloa. Ensimmäisen summat ovat 15 ja 5, toisen 5, 5 ja 10. Pyydä kahta jonglööriä aloittamaan yhdessä ja pysähtymään kymmenennen iskun kohdalla. Toinen on jo lähtötilanteessa. Toisella on vielä kaksikymmentä iskua jäljellä. [Pallojen permutaatioita käsittelevässä tutkimuksessa](https://sites.math.washington.edu/~billey/classes/561.fall.2021/past.articles/Butler.Chung.Cummings.Graham.juggling_cards.pdf) on toinen tapa seurata, mitkä pallot vaihtoivat paikkoja.

### Mitä seuraava käsi tietää?

Pyyhi pallojen nimet ja pysähdy juuri ennen iskua. Aseta nappula jokaiseen tulevaan ruutuun, johon pallo on jo matkalla. Ota mukaan heti seuraavana vuorossa oleva ruutu. Yhdeksän paikkaa riittää, kun korkein heitto on yhdeksän. Kirjoita vasemmalta oikealle ykkönen varatulle ja nolla vapaalle paikalle. Kuviossa `531` juuri ennen viitosta rivin pitäisi olla `111000000`.

Nosta ensimmäinen nappula ja siirrä muita pykälä vasemmalle. Pane nostamasi nappula viitosen mukaan uuden rivin viidenteen paikkaan. Saat rivin `110010000`. Kolmonen vie tilaan `101100000` ja ykkönen palauttaa alkuperäisen rivin. Jos ensimmäinen paikka on tyhjä, pelkkä siirto riittää. Tilanäkymässä kukin rivi edustaa verkon yhtä solmua. Numero kertoo, mitä kaarta pitkin seuraavaan solmuun pääsee.

Siirrä yksi nappula alussa toiseen tyhjään ruutuun ja kokeile samaa kolmea heittoa uudelleen. Voisitko saada myös tämän rivin palaamaan ennalleen? [Laskeutumisjonon todistus](20260819100800_grip_algebra/analysis/lean/Juggling/ClosedQueue.lean) antaa vastauksen kaikille epätyhjille tavallisille siteswapeille. Numerosarja läpäisee permutaatiotestin täsmälleen silloin, kun jokin alkurivi sallii kaikki siirrot ja palautuu kierroksen lopussa ennalleen. Kun valitset aloituskohdan, nappuloiden paikat määräytyvät yksikäsitteisesti. Jos kaksi nappulaa osuisi samaan ruutuun, ne saapuisivat aikanaan yhtä aikaa etureunaan. Yhdellä iskulla voit ottaa niistä vain yhden.

Kokeile kuviota `423`. Kolme vierekkäistä nappulaa palaa ennen kuin koko ohje alkaa alusta. Lyhimmälläkin kirjoitusasulla reitti voi käydä samassa solmussa kahdesti. Erottelu on tärkeä [Chungin ja Grahamin tutkimuksessa ensimmäisistä paluista](https://fanchung.ucsd.edu/wp/pjs.pdf). Se antaa tilaa myös improvisoinnille. Kun tuttu rivi palaa, voit valita siitä toisen reitin, jos heitot onnistuvat.

### Kuinka monta ohjetta sivulle mahtuu?

Kuvittele, että painat jokaisen $p$ iskun ohjeen $b$ pallolle omalle lipukkeelleen. Laske aloituskohdan vaihdot ja kokonaisen jakson toistot erikseen. Kun korkeudet ovat epänegatiivisia eikä ylärajaa ole, lipukkeiden määrälle saadaan [klassinen kaava](https://cs.uwaterloo.ca/journals/JIS/VOL22/Butler/butler12.pdf)

$$
N(p,b) = (b+1)^p - b^p
$$

Kolmelle pallolle ja kolmelle iskulle saat 37 lipuketta. Korkein mahdollinen heitto on yhdeksän, koska summa on yhdeksän. Kasvata jakso neljään, niin voit jo heittää kahdentoista korkuisen heiton. Kymmenellä numeronäppäimellä nollasta yhdeksään jää nyt ohjeita kirjoittamatta. Yhden löydät etsimättä. Anna ensimmäiselle heitolle kaikki kaksitoista iskua ja jätä sen perään kolme nollaa.

Rajattu laskenta on oma kokeensa. Pidä nuo kymmenen näppäintä, salli yhdestä kymmeneen iskua ja vaadi vähintään yksi pallo. [Generaattori](20260819100800_grip_algebra/analysis/lean/validation/generated.json) tuotti 4 960 806 eri kirjoitusasua. Yhdeksänpaikkaisen tilaverkon yhtä pitkien suljettujen reittien laskenta antoi samat määrät jokaisella pallomäärällä. Kun valitset kierrokselle yhden aloituskohdan ja lyhimmän kirjoitusasun, jäljelle jää [517 407 luokkaa](20260819100800_grip_algebra/analysis/lean/validation/boundaries.json). Näin suuri luku on erityisen hyödyllinen, kun kahdessa laskutavassa voi erehtyä eri kohdissa.

## 2. Kauanko pallo viipyy kädessä?

Tiedät laskemalla, milloin heität uudestaan. Sulje sormesi juuri sillä hetkellä, kun pallo saapuu. Paljonko aikaa näiden kahden liikkeen väliin jää?

### Ruutujen välissä

Laske kynä ja kuuntele kiinniottoja. Kuuluu pehmeä läpsähdys, kun pallo asettuu sormiin. Yritä aikaistaa ääntä pitäen heitot iskuilla. Kun korkeuden $h$ heitto lähtee iskulla $i$, merkitään kirjaimella $D$ aikaa, jonka pallo viettää kädessä ennen seuraavaa vuoroaan. Lento alkaa hetkellä $i$ ja päättyy hetkellä $i + h - D$. Irrotushetkellä pallo on vapaa ja kiinniottohetkellä jo kädessä.

Ykkönen paljastaa ongelman. Arvolla $D = 1{,}6$ kiinniotto edeltäisi heittoa. Kokeessa voit antaa ykköselle puolen iskun lennon tai aikaistaa sen lähtöä. Jälkimmäinen valinta noudattaa asteikon alueella [Juggling Labista tarkistettua ajoitusta](20260819100800_grip_algebra/analysis/lean/validation/short-flights.md). Lyhin lento kestää 0,3 iskua. Kuviossa `13` ykkösellä lähtevä pallo voi nyt päätyä käteen joko ennen kolmosella heitettyä palloa tai sen jälkeen.

Mittausta varten kannattaa tarkistaa aikayksikkö. [Beek ja Turvey](https://research.vu.nl/en/publications/temporal-patterning-in-cascade-juggling/) tutkivat kaskadissa kädessä vietetyn ajan osuutta käden liikejaksosta. Tasaisessa kahden käden kaskadissa sama käsi toistaa liikkeensä kahden iskun välein. Jaa $D$ kahdella tätä vertailua varten. Jos käsi pitää pallon vuoronsa yli, tarkista ensin, mistä tutkijat laskivat jakson alkavan ja mihin päättyvän.

### Mitä käsiin mahtuu?

Kirjoita muistiin kaikkien hetkellä $t$ käsissä olevien pallojen kirjaimet. Kutsutaan joukkoa nimellä $H(t)$. Olet juuri määritellyt toisenlaisen tilan. Nappularivi kertoi tulevista vuoroista. Kirjaimista näet, mitä voisit laskea pöydälle juuri nyt.

$$
H(t) \subseteq \{A,B,\ldots\}
$$

$$
x(t) \in \{0,1\}^{b}
$$

Anna jokaiselle pallolle oma kytkin. Kolmella kytkimellä on kahdeksan asentoyhdistelmää, kuution kahdeksan kärkeä. Yksi kiinniotto tai irrotus vie särmää pitkin. Samanaikainen vaihto kääntää kahta kytkintä kerralla. Jos piirrät sille lävistäjän, erota se särmästä. Kahden särmän reitti pakottaa päättämään, kumpi käsi liikkui ensin. Samalla kuvaan ilmestyy tila, jota et ehkä koskaan nähnyt.

Seuraa samoja $n$ palloa ja laske, montako niistä on otteessasi. Merkitse määrää kirjaimella $q$. Laske kahdella kädellä pidetty pallo vain kerran. Kun mukana on vähintään yksi pallo, [pidon topologiassa](20260819100800_grip_algebra_en.html) on kolme merkkiä. Kun $q=0$, merkki on α (a). Kun $q=n$, merkki on κ (k). Välillä $0<q<n$ olet sekatilassa ακ (ak). Merkki ∅ tarkoittaa, ettei tarkastelussa ole yhtään palloa. Jos kaikki kolme ovat ilmassa, kädet ovat tyhjät ja merkki on α.

Voit pitää kaikkia palloja tai olla pitämättä yhtäkään. Kumpaakin tapausta vastaa yksi kytkinten asento. Nimettyjen pallojen sekatiloja jää $2^n-2$. Yhdellä pallolla niitä ei ole, kahdella on kaksi ja kolmella kuusi. Yhdeksällä pallolla sekatiloja on 510. Vaadi nyt, että vähintään neljä palloa on otteessa ja vähintään neljä vapaana. Jäljelle jää 252 tilaa, kummallekin keskimmäiselle tasolle 126.

Pidon topologia tarkoittaa tässä käytyjä kosketustiloja ja niiden välisiä sallittuja siirtymiä. Kun järjestys on tärkeä, säilytetään myös suunnattu kulkureitti. Samassa verkossa voi kulkea eri reittejä. [Viiden pallon kokeessa](20261221163750_the_mathematics_of_juggling_fi.html#text-4) voit jopa palata samaan kirjainpariin ja saada seuraavaksi eri pallon. Esityksen palauttamiseksi täytyy tietää myös, monettako kertaa olet tässä kohdassa.

Valitse `13`, aikaistettu heitto ja $D = 1{,}5$. Aloita kosketusjärjestyksen näkymässä tilasta AB, jossa kummassakin kädessä on pallo. Kahdessa painikkeessa näkyvät tilat, joihin eri kerroilla siirrytään. Valitse B. Nyt voit tyhjentää kädet tai palata tilaan AB. Voit jopa jatkaa edestakaisin loputtomiin. Etsi alla olevasta tapahtumaluettelosta kohta, jossa kuvion oikea järjestys pakottaa poistumaan tästä pienestä kierrosta.

Kokeile kytkimillä toista sääntöä. Aluksi kaikki ovat pois päältä. Valitse joka askeleella yksi $n$ kytkimestä satunnaisesti ja käännä se toiseen asentoon. Jokainen kytkin on yhtä todennäköinen ja valinnat ovat toisistaan riippumattomia. Pysähdy, kun kaikki ovat ensimmäistä kertaa alun jälkeen samassa asennossa. Kolmella kytkimellä tähän kuluu keskimäärin neljä askelta, viidellä kuusitoista. Ensimmäinen käännös lasketaan mukaan. Kun kytkimiä on vähintään kaksi, vastaus on $2^{n-1}$. [Paluuaikalain todistus](20260819100800_grip_algebra/analysis/lean/Juggling/Excursion.lean) osoittaa myös, että yhtälöt määräävät keskimääräisen odotusajan jokaisesta välimuodosta. Pelissä saat itse valita seuraavan siirron. Kokeile siellä, kuinka pitkään pystyt pitämään osan kytkimistä päällä ja osan pois päältä.

### Pallo, joka pysyy kädessä

Anna toiselle kolme samanlaista palloa ja pyydä yksi takaisin. Kaskadista on ehkä helpoin osoittaa juuri kämmenelle laskeutuvaa palloa. Ennen kuin ehdit ojentaa sormesi, pallo saattaa olla jo matkalla toiseen käteen. Kolme palloa saa mukaan kuvioon toisinkin. Pidä kolmas pallo toisessa kädessä ja heittele kahta muuta toisella. Nyt ehdit valita rauhassa.

Aloita kuvioista 3 ja 42. Pidä ensin pitoajat ennallaan ja seuraa käsiä muutaman iskun ajan. Pysäytä liike ja laske, montako palloa käsissä on. Sillä hetkellä lukemat voivat erota toisistaan. Koko jakson aikana kummassakin kuviossa on puolet ajasta käsissä yksi pallo ja puolet ajasta kaksi. Kuvittele, että saat tallenteesta takaisin vain nämä kaksi prosenttilukua.

[Avaa vuorovaikutteinen versio](20261221163750_the_mathematics_of_juggling_fi.html#lab-2)

Luvut osuvat yksiin, koska rytmit on valittu sitä varten. Siteswap-merkinnän numero kertoo, monenko iskun päästä sama pallo on taas vuorossa. Kolmen pallon kaskadissa 3 kukin pallo viettää kädessä puolitoista iskua kolmesta. Kuviossa 42 kumpikin lentävistä palloista viettää kädessä yhden iskun neljästä. Kakkonen tarkoittaa tässä yhtäjaksoista pitoa. Käsi voi piirtää ilmaan mutkikkaankin kuvion pallon pysyessä mukana.

Seuraa nyt kirjaimia. Kaskadissa 3 näet kaikki kuusi sekatilaa A, B, C, AB, AC ja BC. Kuviossa 42 näet vain tilat B, AB ja BC. Merkki on kummassakin koko ajan ακ. Murtoluku kertoo, monessako eri sekatilassa käyt. Prosentit kertovat, kuinka suuren osan ajasta kukin merkki näkyy. Voit palata tilaan B monta kertaa, ja se lasketaan silti vain kerran.

Valitse näkymäksi ”Seuraa yksittäisiä palloja” ja etsi yhtenäinen väripalkki. Kuljeta sormeasi sitä pitkin, kun kahden muun pallon väri välillä katkeaa. Kaskadissa jokainen pallo on kädessä 50 prosenttia ajasta. Kuviossa 42 osuudet ovat 25, 25 ja 100 prosenttia. Summaksi tulee 150 prosenttia, koska molemmat kädet voivat olla yhtä aikaa varattuina. Kummassakin kuviossa kädessä on keskimäärin puolitoista palloa.

Vaihda tilaverkkoon. Kohdassa AB käsissä ovat pallot A ja B. Viiva yhdistää ajallisesti peräkkäiset tilat. Kaskadissa käyt läpi kaikki kolme yksittäistä kirjainta ja kaikki kolme paria. Kuvion 42 jokaisessa solmussa on mukana sama kirjain. Kolme solmua muodostaa polun, jota kuljetaan edestakaisin keskimmäisen kautta. Yksi pallo on mukana jokaisella pysähdyksellä.

Tässä kokeessa sovimme, että kakkonen tarkoittaa pitoa. [Juggling Labissa](https://jugglinglab.org/html/ssnotation.html) voit kirjoittaa myös 2T ja heittää pallon ilmaan. Kuvittele hetki, jolloin sormet aukeavat. Alussa laskemasi luvut kertovat, miten paljon käsillä oli tekemistä. Toinen odottaa yhä palloaan. Minkä pallon voit antaa takaisin keskeyttämättä kahden muun liikettä?

Valitse 55500 / 50505. Kun pitoaika on yksi isku, sekatilan osuus on kummassakin kuviossa 60 %. Nosta kumpikin pitoaika puoleentoista iskuun. Nyt jokainen pallo on kädessä 30 % ajasta. Voit tarkistaa sen valitsemalla kuvien alta yhden kirjaimen kerrallaan. Sekatilan osuudet ovat silti 70 % ja 80 %. Ensimmäisessä kuviossa on kaksi peräkkäisten heittojen paria. Toisessa on vain yksi, jaksojen rajalla. Kunkin parin otteet osuvat päällekkäin puolen iskun ajan.

Valitse nyt 12 iskua · 4 palloa ja säädä molemmat pitoajat taas puoleentoista iskuun. Jätä kolme kirjainta valituiksi. Kuvien alta näet, kuinka suuren osan ajasta kaikki kolme palloa ovat yhtä aikaa otteessa riippumatta siitä, missä neljäs on. Jätä vuorostaan jokin toinen kirjain pois. Lukemat täsmäävät yhä. Kokeile mitä tahansa paria tai yhtä palloa. Ero näkyy vasta, kun valitset kaikki neljä. Ensimmäisessä kuviossa kaikki neljä ovat otteessa puolen iskun ajan, toisessa eivät hetkeäkään. A ja C palaavat kuuden iskun välein, B ja D neljän. Vain C:n heittohetket muuttuivat. Kädet vuorottelevat. Sekatilan osuus kasvaa 70,8 prosentista 79,2 prosenttiin. Laske nyt mahdolliset aloituskohdat. Kullakin pallolla on neloselle kaksi vaihtoehtoa ja kuutoselle kolme. Näin syntyy 625 aikataulua. Yksittäisten pallojen ja parien pitoajat jakavat ne 62 luokkaan. Kolmikot eivät tarkenna jakoa. Kun mittaat kaikkia neljää yhdessä, saat 66 luokkaa. [Kahdentoista iskun todistus](20260819100800_grip_algebra/analysis/studies/scheduled_shares.md) kertoo, miksi lyhyempi jakso ei riitä, kun kummallakin kädellä on omat kaksi palloaan ja ajoitussäännöt pysyvät samoina.

Katso ensimmäisen kuvion kahta peräkkäistä nollaa. Voisiko ne kieltää? Jos kummallakin kädellä on omat kaksi palloaan ja saman pallon peräkkäisten heittojen välillä on vähintään neljä iskua, kahden peräkkäisen kaksoisheiton jälkeen tulee väistämättä kaksi tyhjää iskua. Kun kättä vaihdetaan joka iskulla eikä kahta tyhjää iskua peräkkäin sallita, kummankin käden palloparin yhteinen pitoaika ja yksittäisten pallojen pitoajat riittävät sekatilan osuuden laskemiseen. Kokeile vertailua 4 / 4[44]40 puolentoista iskun pitoajalla. Yksittäin jokainen pallo on otteessa 37,5 % ajasta. Valitse sitten B ja C. Oikealla ne palaavat aina yhdessä.

Vertaa kuviota 4 ensin kuvioon [44]0 ja sitten kuvioon (4,4). Yhden iskun pitoajalla jokainen pallo on kädessä neljäsosan ajasta. Sekatilan osuus laskee kummassakin vertailussa täydestä jaksosta puoleen. Kuviossa [44]0 yksi käsi ottaa molemmat pallot kerralla. Kuviossa (4,4) kumpikin käsi ottaa yhden. Pelkistä kirjaimista et näe tätä eroa.

Paina painiketta 441 / 531 ja seuraa palloa A. Kun pitoaika on yksi isku, kummassakin kuviossa on käsissä yksi pallo viisi kuudesosaa ajasta. Muun ajan kädet ovat tyhjät. Katso prosentteja. Kuviossa 441 aika jakautuu tasan kolmen pallon kesken. Kuviossa 531 yksi pallo on kädessä kolmasosan ajasta, kaksi muuta kumpikin neljäsosan. Kummankin lukusarjan voit lausua kolmella iskulla. Kuuden iskun kuluttua kuvion 531 pallot ovat taas lähtöpaikoillaan. Kuviossa 441 saat odottaa kahdeksanteentoista iskuun asti. Kokeile seuraavaksi jotakin paria [Jack Boycen työpajamonisteesta](https://www.jonglage.net/theorie/notation/siteswap-avancee/refs/Jack%20Boyce%20-%20Siteswap%20Workshop%20Notes%20-%20Lodi%20Juggling%20Festival%20-%20B.pdf#page=1). Tuttuun kolmoseenkin mahtuu yllätys. Kuten [Juggling Labin oppaassa](https://jugglinglab.org/html/ssnotation.html) kerrotaan, sekä kaskadi että Mills Mess merkitään kolmosella. Käsivarsien liikkeen saat valita itse.

Jätä kuvioksi 441 ja vertaa kokonaista kierrosta [laskurin](../demo/holding_calculator/index.html) tulokseen, kun pitoajaksi on asetettu 50 %. Animaatiossa ykkönen lentää vähintään puoli iskua. Laskurissa lennolle riittää 0,05 iskua. Tilan α osuus pienenee kuudesosasta kuudeskymmenesosaan. Kokeile sitten kuviota [32]1. Merkki on kummassakin koko ajan ακ, vaikka yhden pallon pidon osuus pienenee 25 prosentista 2,5 prosenttiin. Kun vertaat vain kolmen merkin aikaosuuksia, [560 vertailusta](20260819100800_grip_algebra/analysis/studies/signs.md) jää huomaamatta 20 tällaista eroa.

Valitse nyt [32]3 ja aseta pitoajaksi puoli iskua. Laske ensin käsissä olevat pallot ja katso sitten kirjaimia. Kun [vertaat tuloksia Juggling Labin tuloksiin](20260819100800_grip_algebra/analysis/lean/validation/check_classics.mjs) tällä pitoajalla, saat saman lukumäärän 111 tapauksessa 112:sta. Laske pallot yhteisen jakson jokaisen neljännesiskun puolivälissä. Poikkeus oli 41x(4x,3). Kun seuraat yksittäisiä palloja, erotat vielä kolme tapausta, joissa edes kirjainten vaihtaminen keskenään ei riitä sovittamaan havaintoja yhteen. Kuvion [32]3 jakso kesti tässä kokeessa kuusi iskua ja Juggling Labissa kahdeksan. Kuviolle [54]24 saatiin vastaavasti 18 ja 30 iskua, kuviolle (4,2)(2x,[44x]) taas 8 ja 12.

### Kosketusten järjestys

Avaa toinen käsi hiukan ennen kuin toinen sulkeutuu. Molemmat kämmenet ovat hetken tyhjinä. Vaihda liikkeiden järjestystä, niin kummassakin kädessä on hetken pallo. Jos ajoitat liikkeet täsmälleen yhteen, käsissä olevien pallojen määrää kirjaavalle sattuu jotakin merkillistä. Yksi pallo lähti, toinen tuli, ja kynä pysyi ykkösen kohdalla.

Pidä heitot iskuilla. Liukusäätimellä valitset, kuinka kauan pallo on kädessä ennen seuraavaa heittoa. Ykkönen tarkoittaa yhtä iskua. Mitä suurempi luku, sitä aikaisemmin otat pallon kiinni. Seuraa kaskadissa 3 pientä rakoa yhden väripalkin lopun ja seuraavan alun välillä.

[Avaa vuorovaikutteinen versio](20261221163750_the_mathematics_of_juggling_fi.html#lab-3)

Yhden iskun kohdalla rako sulkeutuu. Kiinniotto ja heitto osuvat yhteen. Kuudessa tällaisessa vaihdossa kolme nimettyä palloa ja molemmat kädet käyvät läpi kokonaisen jakson. Siirrä säädintä neljännesiskun verran kumpaan suuntaan tahansa. Kukin vaihto vie nyt kaksi askelta. Väliin jää säätimen toisella puolella hetki tyhjin käsin ja toisella hetki kaksi palloa käsissä.

Katso kuviota 42. Yksi pallo pysyy kädessä. Toinen käsi heittää joka toisella iskulla. Kun kiinniotto siirtyy välissä olevan iskun yli, sillä ei ole vastassaan heittoa, jonka kanssa vaihtaa paikkaa. Sen vuoro säilyy. Yksi hiljainen isku selittää, miksi sama kohta asteikolla merkitsee näille kahdelle kuviolle niin eri asioita.

Mallissa voi sanoa tarkasti, mikä säilyy. Kiinnitä kunkin pallon reitti, pidot ja heittojen iskut. Valitse kaikille heitoille sama pitoaika ja mittaa se kellon kokonaisina aikayksikköinä. Kun pitoaika pysyy kahden peräkkäisen kokonaisen iskun välissä, nimettyjen pallojen kontaktitilat seuraavat toisiaan samassa järjestyksessä. Kaikki kiinniotot siirtyvät iskun sisällä yhdessä. Yksi vaihe pitenee viereisen kustannuksella, kunnes rajalla toinen häviää. [Lean-todistus](20260819100800_grip_algebra/analysis/lean/Juggling/ContactOrder.lean) sallii vertailtaville kelloille eri tikitystaajuudet.

Vaikeampi kysymys on, millä rajanylityksillä järjestys todella muuttuu. Jos heität iskulla $i$ korkeuden $h$, katso yhtä iskua ennen saman pallon seuraavaa heittoa. Lähteekö iskulla $i + h - 1$ toinen pallo? [Ensimmäisten 108 merkintäjonon](20260819100800_grip_algebra/analysis/lean/validation/external/order-short.json) joukossa ehto täyttyi 74 kertaa. Kun pitoaikoina oli puoli, yksi ja puolitoista iskua, sääntö ennusti [418 uudesta jonosta](20260819100800_grip_algebra/analysis/lean/validation/external/order-long.json) oikein kaikki 304 muutosta ja 114 ennallaan säilynyttä järjestystä.

[Vertailu Juggling Labiin](20260819100800_grip_algebra/analysis/lean/validation/contact-order.md) kattoi kelvolliset kuviot, joissa oli vähintään yksi pallo ja yhdestä kuuteen numeroa joukosta 0, 2, 3, 4 ja 5. Kakkoset olivat pitoja. Yleinen rajasääntö on yhä hypoteesi. Palauta säädin ykköseen. Kynällä voisi piirtää suoraa viivaa koko iltapäivän ja hukata jokaisen sen alla tapahtuvan vaihdon.

### Lentävä kakkonen

Ota yksi pallo ja varaa sille kolme iskua. Jätä ensimmäisellä iskulla käsi tyhjäksi. Heitä pallo toisella iskulla kädestä toiseen. Sulje kolmannella sormet pallon ympärille ja pidä se käden seuraavaan vuoroon asti. Tyhjästä iskusta aloitettuna kuvio on `012`.

Kokeile samaa vielä kerran ja heitä pallo vastaanottavasta kädestä vähän ylöspäin. Pallo ehtii käydä ilmassa ja palata ajassa, jonka varasit pitämiseen. Käynnistä molemmat versiot ja pysähdy heti kakkosen jälkeen. Katso, kummassa kirjaimen ympärillä on rengas.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-8)

Miksi edellisellä heitolla on väliä? [JuggleMasterin versiossa 2.0.1](https://www.npmjs.com/package/jmlib/v/2.0.1) nopean syötön jälkeen liikkeen ilmaisin voi jäädä päälle. Oletustyylissä ohjelma laskee silloin seuraavalle kakkoselle lentoradan. [Juggling Toolsin versiossa 1.1.0](https://www.npmjs.com/package/@juggling-tools/simulator/v/1.1.0) valittu asetus pitää kaikki kakkoset kädessä. Yllä olevat kuvat jäljittelevät ratkaisuja yhteisellä kellolla. Alkuperäisessä kokeessa toisesta ohjelmasta luettiin liiketietoja, toisessa verrattiin pallon ja käden sijainteja.

Pari `12` poimi [227 kuviosta 40 eroa](20260819100800_grip_algebra/analysis/lean/validation/animators.json). Uusista seitsemän numeron jonoista se ennusti [kaikki 60 eroa 264 kuviossa](20260819100800_grip_algebra/analysis/lean/validation/animators-long.json) ilman vääriä hälytyksiä. Kierrä `012` muotoon `201`. Kakkonen on ensimmäinen lukemasi numero ja sen lennon syy sivun viimeinen. Jakson rajan yli siirretyissä pareissa säilyivät [kaikki 100 eroa](20260819100800_grip_algebra/analysis/lean/validation/animators-seam.json).

Kokeile vertailuksi kuviota `42`. Senkin kakkosen voi halutessaan heittää. Kerro toiselle jonglöörille tarkasti, mitä teit, ja lisää puuttuva ohje. [Juggling Labissa](https://jugglinglab.org/html/ssnotation.html) heitettävän kakkosen merkintä on `2T`.

## 3. Kun kellot käyvät eri tahtiin

Pidä luvut ennallaan ja aikaista kiinniottoja hieman. Kuuntele, mitkä kaksi tapahtumaa vaihtavat ensimmäisinä paikkaa.

### Peitä korkeat heitot

Palaa numeroriville. Jätä ykköset pois ja pidä pallo kädessä jokaisella kakkosella. Valitse kaikille lennoille sama nollaa suurempi ja kahta iskua lyhyempi pitoaika $D$. Peitä paperilapuilla kaikki kakkosta suuremmat numerot. Jos alkuperäinen kuvio oli kelvollinen, tiedät yhä, montako palloa käsissä on kunakin hetkenä. Merkitse kakkosten alle $T$ ja nollien alle $Z$. Lue merkki ykköseksi ja tyhjä kohta nollaksi.

Pysähdy heti iskun $j$ jälkeen. Kuvittele ensin, että jokainen lentävä pallo saapuu täsmälleen omalla vuorollaan. Vain kakkonen voi jättää pallon käteen iskun yli. Se on voinut alkaa nyt tai yhtä iskua aiemmin. Kun annat jokaiselle saapuvalle pallolle yhden iskun pitoaikaa, mukaan tulee myös seuraavan vuoron pallo, ellei vuoro ole tyhjä tai edellisen iskun kakkonen jo varaa sitä. Toinen isku lisää vielä sitä seuraavan vuoron. Kirjoita [kolme tulosta](20260819100800_grip_algebra/analysis/lean/validation/word-structure.md) omille riveilleen.

$$
q_0(j) = T(j) + T(j - 1)
$$

$$
q_1(j) = 1 + T(j) - Z(j + 1)
$$

$$
q_2(j) = 2 - Z(j + 1) - Z(j + 2)
$$

Kokeile arvoa $D = 1{,}6$. Käytä iskun neljän ensimmäisen kymmenyksen ajan keskimmäistä riviä ja loput kuusi kymmenystä alinta. Kun pitoaika jää alle yhden iskun, vuorottelevat kaksi ensimmäistä riviä samaan tapaan. Yritä saada tulokseksi kolme. Jokainen lauseke antaa enintään kaksi. Jotta voisit toteuttaa paperikiekkojen reitin käsilläsi, ainakin yhtä äskeisistä säännöistä täytyy muuttaa.

### Vaihto, joka katoaa laskuista

Aseta $D$ ykköseksi ja vertaa kuvioita `0246` ja `0642`. Sano jokaisen iskun jälkeen käsissä olevien pallojen määrä ääneen. Ensimmäisessä kuviossa sanot 1, 2, 1, 0. Toisessa voit toistaa sanaa yksi. Silti juuri toisessa kuviossa tapahtuu neljällä iskulla kaksi vaihtoa, joissa yksi pallo lähtee ja toinen tulee käteen samalla hetkellä. Ero löytyy kolmen vierekkäisen numeron järjestyksestä.

Oletetaan, että iskulla $j$ lähtee pitkä heitto. Samanaikainen kiinniotto toisi pallon ruutuun $j + 1$. Jos ruutu on tyhjä, palloa ei tule. Jos edeltävässä ruudussa $j - 1$ on kakkonen, sen pallo varaa jo ruudun $j + 1$. Muita esteitä ei ole, koska ruudussa $j$ on pitkä heitto. Voit siis peittää muun sivun vaihdon ajaksi.

$$
h(j) > 2
$$

$$
h(j - 1) \ne 2
$$

$$
h(j + 1) \ne 0
$$

Yritä poistaa kaikki vaihdot numeroilla nollasta yhdeksään ilman ykkösiä. Jokaiselle heitolle tarvitaan oma kiinniottoisku. Kun kiinniotot ja heitot osuvat eri iskuille, korkeintaan puolet numeroista voi merkitä heittoa. Niiden korkeus on enintään yhdeksän, muiden enintään kaksi. Keskiarvo on siis korkeintaan 5,5. Tämä [yläraja](20260819100800_grip_algebra/analysis/lean/Juggling/ExchangeBound.lean) sulkee pois kuusi palloa jakson pituudesta riippumatta. Lyhyt kuvio `28` näyttää, kuinka lähelle rajaa kokonaisella pallomäärällä pääsee. Salli korkeus kymmenen, niin sama pidon ja korkean heiton vuorottelu antaa kuusi palloa.

### Kaksi kiinniottoa iskun kymmenyksen välein

Kun palautat ykkösen, vastaan tulee toinen raja. Aseta ruutuun $j$ ykkönen ja anna pallon lentää puoli iskua. Arvolla $D = 1{,}5$ ruutuun $j + 2$ matkalla oleva pitkä heitto päättyy juuri samalla puoli-iskulla. Katso kuviota `123`. Kakkonen pitää syötetyn pallon vastaanottaneessa kädessä. Kolmonen tuo toisen pallon vastakkaiseen käteen täsmälleen samalla hetkellä.

Pidennä pitkän heiton jälkeistä pitoaikaa arvoon 1,6. Kuviossa `13` toinen kiinniotto osuu nyt hetkeen 0,4 ja toinen hetkeen 0,5. Aikaistetussa versiossa lyhyt syöttö päättyi jo hetkellä $-0{,}6$. Kummassakin tapauksessa lasket neljässä iskussa kahdeksan muutosta. Sano pallon kirjain irrotuksen kohdalla ja sitten heti seuraavan tapahtuman kirjain. Toisessa versiossa kuulet saman kirjaimen peräkkäin.

### Kumpi pallo palaa ensin?

Sano A, kun pallo irtoaa sormistasi. Valmistaudu sanomaan seuraava kirjain heti, kun jommallekummalle pallolle tapahtuu jotakin. Kahden pallon kuviosta `13` voi saada samoihin neljään iskuun kaksi erilaista sävelmää.

Lue molemmat sarjat A:n irrotuksesta alkaen. Miinus tarkoittaa heittoa ja plus kiinniottoa. Aika alkaa kierroksen lopussa uudelleen nollasta. Aloita kolmosten pitoajasta 1,6 iskua ja peitä kummankin sarjan viimeinen sarake, joka kertoo käsiin jääneet pallot.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-9)

Ensimmäisessä versiossa A lentää puoli iskua. B lähti edellisellä kolmosella, ja sen lentoa on jäljellä neljä iskun kymmenystä. Sanot A, B, A. Toisessa versiossa ykkönen lähtee niin aikaisin, että ennen sovittua kiinniottoa jää kolme kymmenystä lentoaikaa. Sanot A, A. Äänipari merkitsee välitöntä paluuta. Heti irrotusta seuraava tapahtuma on saman pallon kiinniotto.

Vaihda teippien värit. Kirjaimet vaihtuvat, mutta saman kirjaimen toisto säilyy. Iskun verran myöhemmin aloitettu tallenne vain siirtää paria kierroksella. Siksi välittömien paluiden määrästä on apua, kun simulaattorit nimeävät pallot eri tavoin. Laske mukaan myös lopun ja alun liitoskohta.

Siirrä säädin kohtaan 1,5. Kiinteällä lentoajalla kaksi kiinniottoa osuu samalle riville. Kohdassa 1,6 ne erkanevat ja järjestys merkitsee taas. [Kaikissa 312 ykkösen sisältävässä kuviossa](20260819100800_grip_algebra/analysis/lean/validation/short-flights.md) molemmat säännöt antoivat arvolla 1,6 yhtä monta muutosta, mutta 246 kuviossa järjestys erosi. Kokeen läpi kantoi yksinkertainen kysymys. Kenen nimi kuului seuraavaksi?

#### Anna käsille eri pitoajat

Palaa kuvioon `13`. Säädä kädet erikseen. Anna parillisille iskuille pitoaikaa 1,6 ja parittomille 1,4 iskua. Iskulta $-1$ lähtevä kolmonen tulee vuoroon iskulla 2. Siksi parillisten iskujen käsi ratkaisee kiinnioton hetken. Kiinteällä lentoajalla kuulet ensin kirjaimen B hetkellä 0,4 ja sitten kirjaimen A. Vaihda nyt käsiä. Kolmonen saapuu hetkellä 0,6. Molemmissa sarjoissa kuulet ensin A:n. Paperilla kolmonen on pysynyt koko ajan paikallaan.

Kokeile samaa vaihtoa [312 kuvion aineistossa](20260819100800_grip_algebra/analysis/lean/validation/hands.json). Kun pidempi aika osuu parillisille iskuille, säännöt antavat eri järjestyksen 220 kuviossa. Parittomilla iskuilla vastaava luku on 205. Erotuksesta voisi päätellä, että vaihto vaikutti viiteentoista kuvioon. Todellisuudessa 41 eroa katosi ja 26 tuli tilalle. Vaihto vaikutti kaikkiaan 67 kuvioon. Se, miten ne jakautuvat näihin kahteen ryhmään, riippuu siitä, minkä iskun nimesit nollaksi.

#### Missä äänet kohtaavat?

Anna taas kummallekin kädelle sama pitoaika $D$. Ensimmäisessä sarjassa ykkösen lentoaika on $v$ iskua, toisessa vähintään $u$ iskua. Lähteköön ensimmäisen sarjan ykkönen hetkellä nolla. Iskulle kaksi tuleva pitkä heitto saapuu hetkellä $2 - D$. Kun kiinniotot osuvat yhteen, molemmat nimet näkyvät samalla rivillä. Toinen raja tulee vastaan, kun aikaistettu irrotus siirtyy kokonaisen iskun taaksepäin edellisen pitkän heiton kohdalle.

$$
D + v = 2
$$

$$
D + u = 2
$$

Kiinteä lentoaika on 0,5 iskua ja lyhin sallittu 0,3 iskua. Siksi rajat ovat 1,5 ja 1,7. Kokeile kuviota `0134` arvolla 1,6 ja [käännä aika](20261221163750_the_mathematics_of_juggling_fi.html#text-10), niin saat kuvion `0413`. Yksi ero katoaa. Arvolla 1,7 ilmaantuu toinen, tällä kertaa irrotuksiin. [Yleinen sääntö ja sen ehdot](20260819100800_grip_algebra/analysis/lean/validation/clocks.md) selittävät, miksi lennon molempia päitä kannattaa seurata. Jos et enää kuule kahta ääntä yhtä aikaa, kuuntele heiton alkua.

### Miten kahta esitystä verrataan?

Oletetaan, että tallenteet alkavat eri hetkistä ja joku on vaihtanut pallojen värit. Valitse yhteinen aikaväli, johon mahtuu kokonaisia nimettyjen pallojen jaksoja. Jätä peräkkäisistä samoista pitotiloista yksi myös lopun ja alun liitoskohdassa. Voit siirtää rengasmaisia luetteloita toisiinsa nähden ja nimetä pallot kerran uudelleen koko tallenteen ajaksi. Jos luettelot nyt täsmäävät eteenpäin luettuina, kosketusjärjestykset ovat yhtäpitävät. Tauko saa venyä. Kaksi peräkkäistä tapahtumaa erottuu edelleen samanaikaisista.

Kiinnitä pallojen reitit ja pidot. Anna kaikille lennoille sama rationaalinen pitoaika $D = k + f$, missä $k$ on kokonaisluku ja $0 < f < 1$. Heitot pysyvät iskuilla ja kaikki kiinniotot siirtyvät yhdessä iskun kohtaan $1 - f$. Iskun alkuosassa näet kokonaisluvulla $k$ lasketun tilan, loppuosassa luvulla $k + 1$ lasketun. Kun muutat lukua $f$ välin sisällä, vaiheiden kestot muuttuvat järjestyksen säilyessä. [Lean-todistus](20260819100800_grip_algebra/analysis/lean/Juggling/ContactOrder.lean) sallii jopa kahden eri tahtiin tikittävän kellon käytön. Rajalla toinen vaihe katoaa.

Ykköskokeessa lyhyelle ja pitkälle heitolle on omat sääntönsä. [Kahden koeryhmän kaikissa 312 kuviossa](20260819100800_grip_algebra/analysis/lean/validation/short-flights.md) kiinteän lentoajan malli ja Juggling Lab antoivat arvolla $D = 1{,}6$ saman määrän muutoksia. Järjestys erosi 246 kuviossa. [Anna mallissa toiselle kädelle](20261221163750_the_mathematics_of_juggling_fi.html#text-9) pitoaikaa 1,4 iskua ja toiselle 1,6. Vaihda sitten pitoajat keskenään. [Aineiston 312 kuviosta 67:ssä](20260819100800_grip_algebra/analysis/lean/validation/clocks.md) vaihto ratkaisee, antavatko ajoitussäännöt saman järjestyksen. Arvolla $D = 1{,}25$ yksittäisissä näytteissä näkyi edelleen eroja, mutta kaikki sykliset järjestykset täsmäsivät. Simulaattorilta voi kysyä paljon tarkempia kysymyksiä, kun tietää, mitkä erot on valmis sivuuttamaan.

### Kun simulaattorit ovat eri mieltä

Kirjoita paperinauhaan monta kertaa peräkkäin 13 ja teippaa päät yhteen. Pane sormi ykköselle ja lue ääneen neljä numeroa. Siirrä sormea yksi kohta ja aloita alusta. Samaan rytmiin pääsee sisään kahdesta kohdasta. Kaksi jongleerausohjelmaa päätyy jälkimmäisellä lukutavalla samaan tulokseen. Ensimmäisellä ne ovat eri mieltä. Mistä etsisit syytä?

Aloita laskeminen nollasta. Heitolla 1 pallo siirtyy toiseen käteen, joka heittää sen uudestaan yhden iskun kuluttua. Heitolla 3 aikaa on kolme iskua. Katso ensin kahta ensimmäistä riviä. Niillä näet [Juggling Labista](https://github.com/jkboyce/jugglinglab/tree/28a141ad37ae1101f9b0f5dc73f4b024bee231b8) ja [gswapista](https://github.com/yDgunz/gswap/tree/d14a538a4b8e90293a381a6c2dea0784a509624c) tallennetut tapahtumat. Kukin sarake näyttää yhden iskun heitot. Etene neljännesisku kerrallaan ja seuraa, mitkä pallot ovat käsissä.

[Avaa vuorovaikutteinen versio](20261221163750_the_mathematics_of_juggling_fi.html#lab-5)

Valitse 13 ja pysähdy toiseen sarakkeeseen. Juggling Labissa palaava pallo heitetään kolmosena. gswapissa kaksi palloa lähtee yhtä aikaa, toinen kolmeksi iskuksi ja toinen yhdeksi. Merkinnän [31] hakasulkeet sijoittavat heitot samalle iskulle. Kaksi saraketta myöhemmin on nolla eli tyhjä vuoro. Vaihda syötteeksi 31, niin sulkeet katoavat.

Ero syntyy jo ennen ensimmäistä kiinniottoa. [gswap](https://github.com/yDgunz/gswap/blob/d14a538a4b8e90293a381a6c2dea0784a509624c/js/Juggler.js) varaa palloille aluksi kaksi peräkkäistä vuoroa. Jos ensimmäinen heitto on ykkönen, ensimmäinen pallokin tarvitsee jälkimmäisen vuoron. Seuraava heitto määrätään kullekin pallolle sen palatessa. Päällekkäisestä varauksesta voi syntyä täsmällisesti toistuva rytmi.

Tässä huolellinenkin tarkistus voi antaa rauhoittavan vastauksen väärään kysymykseen. Seuraa kumpaa tahansa palloa yllättävässä kierrossa. Se ehtii aina omaan seuraavaan heittoonsa. Tallennetut kontaktit sopivat näihin reitteihin. Toisessa tarkistuksessa on luettava koko nauha tyhjine vuoroineen ja verrattava sitä syötteeseen. [Vertailussa](20260819100800_grip_algebra/analysis/lean/validation/external/README.md) oli 112 kelvollista, enintään nelinumeroista jonoa, joissa käytettiin numeroita 1–5. Niistä 45 muuttui gswapissa, vaikka aloituskohtaa sai vaihtaa.

Kokeile vielä kakkosta ennen kuin päätät, mistä erimielisyys johtuu. Juggling Labissa pallo pysyy kädessä. Tässä gswapin tallenteessa se lentää. Juggling Labissakin saat jälkimmäisen tulkinnan kirjoittamalla [2T](https://jugglinglab.org/html/ssnotation.html). Tällä kertaa riittää, että sovitte keskenänne, miten kakkonen luetaan. Jonon 13 kohdalla voitte sopia merkinnöistä ja kiertää paperinauhan vielä kerran. Kaksi sormea pyrkii yhä samaan kohtaan.

Valitse 312 ja vertaa pelkkiä heittokorkeuksia. Kaikilla kuudella rivillä näkyy sama heittojärjestys. Ota nyt pidot mukaan ja katso ykkösen jälkeistä kakkosta. [JMLibissä](https://www.npmjs.com/package/jmlib/v/2.0.1) ja gswapissa pallo lähtee ilmaan. [Juggling Toolsissa](https://www.npmjs.com/package/@juggling-tools/simulator/v/1.1.0) ja Juggling Labissa se pysyy kädessä. Siirrä alkua yhdellä iskulla, niin saat 123. Samat kolme numeroa kiertävät yhä samassa järjestyksessä. Mikä ohjelma sijoittaa nyt kaksi heittoa samaan sarakkeeseen?

[Vertailussa](20260819100800_grip_algebra/analysis/lean/validation/check_panel.mjs) ovat mukana kaikki kelvolliset yhdestä neljään numeroa pitkät merkinnät, joissa käytetään numeroita 1–5. Kaikki neljä ulkoista ohjelmaa antoivat samat heittokorkeudet 67 tapauksessa 112:sta. Kun seuraat yksittäisiä palloja koko jakson ajan, yhteisiä tuloksia jää 39. Kahdelta viimeiseltä riviltä voit tarkistaa erikseen sivuston animaattorin ja FM-1:n tulokset. Jokaiselta iskulta on neljä havaintoa. Niiden välissä tapahtuva vaihto voi jäädä huomaamatta.

Kierrä nauha kahdesti sormen ympäri, niin saat kuviosta 13 merkinnän 1313. Siirrä sormea ja saat 3131. Kun yhdistät toistot ja eri kohdista alkavat merkinnät, jäljelle jää 30 kuvioperhettä. Neljässä perheessä kaikki neljä ulkoista ohjelmaa antoivat samat kontaktihistoriat jokaisella syötteellä. Kolmessatoista perheessä yksikään merkintä ei antanut kaikissa neljässä samaa tulosta. Muissa kolmessatoista tulos riippui kirjoitustavasta. Näistä luvuista voi päätellä vain vähän siitä, miten jokin muu simulaattori käyttäytyisi.

Kun reitit täsmäävät, [anna käsille eri pitoajat](20261221163750_the_mathematics_of_juggling_fi.html#text-9). Kuviossa 13 sama kolmonen voi saapua käteen ennen ykköstä tai sen jälkeen.

Anna myös irrotusten välin vaihdella. Alussa kummassakin kädessä on pallo ja kolmas on ilmassa. Vapautunut käsi ottaa kiinni pallon, joka oli jo ilmassa. Ajoita kiinniotto kahden peräkkäisen irrotuksen puoliväliin riippumatta siitä, kumpi käsi irrottaa seuraavaksi. Jos väli on 240 millisekuntia, kiinnioton kummallekin puolelle jää 120 millisekuntia. Jos väli on 40, jää 20. Kun [käsien vakioisten irrotusjaksojen suhde on irrationaalinen](20260819100800_grip_algebra/analysis/studies/polytempo-clocks.md), tämä vara voi käydä mielivaltaisen pieneksi, vaikka käsissä on koko ajan vähintään yksi pallo. Puolivälin valinta edellytti tietoa seuraavan irrotuksen ajankohdasta. Miten ajoittaisit kiinnioton, jos kuulisit merkin vasta irrotushetkellä?

### Mitä todistuksella voi tarkistaa?

Avaa Lean-näkymä. Vaihda numero ja katso, minkä väitteen pyydät konetta tarkistamaan. Sanalla `example` alkava rivi väittää tietyn luettelon täyttävän tavallisen siteswapin määritelmän. Kopioi se alkuriveineen [Lean-projektiin](20260819100800_grip_algebra/analysis/lean/README.md). Sivu kirjoittaa väitteen ja todistuksen tarkistus tapahtuu projektissa. Avaa sitten [vierekkäisiä ruutuja koskevat lemmat](20260819100800_grip_algebra/analysis/lean/Juggling/Neighbours.lean) ja etsi kaikkia ruutuja koskeva ehto. Yleisen todistuksen on toimittava jopa niin lyhyellä renkaalla, että molemmat naapurit ovat sama ruutu.

Todistus voi paljastaa laskimesta varsin arkisen virheen. Jonon `00505` jokainen numero tarkoittaa nollaa tai täyttä kierrosta, joten jokainen osoittaa omaan ruutuunsa. Silti [eräs tarkistin](20260819100800_grip_algebra/analysis/lean/validation/catalogues.json) sai jakson pituudeksi 2,5 ja hylkäsi jonon. Se vertasi toistuvien ryhmien sisältöä ottamatta huomioon niiden pituutta. [Paikallinen korjaus](20260819100800_grip_algebra/analysis/lean/validation/catalogues-repaired.json) poisti rajatusta kokeesta kaksikymmentä poikkeamaa. Jonon todistettu ominaisuus, ohjelmavirheen syy ja uusintakokeen tulos ansaitsevat kukin oman lauseensa.

Havaintotavan merkityksen voi kuulla. Käynnistä [kuuden lyhyen kokeen video](20261221163750_the_mathematics_of_juggling/studies.webm). Kuuntele 11 sekunnin kohdalla, miten viisi ja seitsemän iskua lomittuvat. Siirry 16 sekunnin kohdalla seuraamaan kahta kehää. Aloita laskeminen nollasta. Ulkokehällä isku osuu kohtiin 0, 1, 5, 8 ja 10, sisäkehällä kohtiin 0, 1, 4, 9 ja 11. Kummassakin kierroksessa on 16 askelta.

Liikuta neljän askeleen ikkunaa kummankin kehän ympäri. Jokainen iskujen ja taukojen jono esiintyy yhtä usein molemmilla kehillä. Jopa iskuparien lukumäärät täsmäävät kaikilla etäisyyksillä kehää pitkin. Levennä ikkunaa yhdellä askeleella. Sisäkehän alkuun mahtuu kolme iskua, ulkokehällä mihin tahansa kohtaan enintään kaksi. [Lean tarkistaa molemmat kierrokset](20260819100800_grip_algebra/analysis/lean/Juggling/MatchedRhythms.lean). Värähtelisikö joustava kahva vielä kolmannen iskun kohdalla? Siihen vastaaminen vaatii [materiaalin muistin mittaamista](20260819100800_grip_algebra/analysis/studies/README.md).

## 4. Heitot uuteen järjestykseen

Palauta kello alkuperäiseen tahtiin. Mitä voit muuttaa kuviossa, jos saat siirrellä vain numeroita?

### Kolme tapaa kääntää korttirivi

Kun kortit ovat vielä pöydällä, kokeile kuviota `0134` takaperin. Oikealta lukien saat `4310`. Nelonen ja kolmonen lähettävät kumpikin pallon ruutuun nolla. Siirrä jokainen korkeus pallon määränpäähän ja lue uusi rivi renkaalla takaperin nollaruudusta lähtien. Saat kuvion `0413`. [Ajan kääntämistä käsittelevässä kokeessa](20261221163750_the_mathematics_of_juggling_fi.html#text-10) voit seurata, mitä kiinniottopareille tapahtuu, kun käännät ajan kahdesti.

Käännä `531` toisella säännöllä. Lue oikealta ja vähennä jokainen numero yhdeksästä. Saat kuuden pallon kuvion `864`. Kun lasket alkuperäiset kolme palloa ja uudet kuusi yhteen, saat valitsemasi ylärajan. [Vaihda paperilla ylärajaa](20261221163750_the_mathematics_of_juggling_fi.html#text-11), niin summakin vaihtuu. Nyt voit jättää yksittäisen pallon paluumatkan sikseen ja kysyä, paljonko kustakin luvusta puuttuu ylärajasta.

Pidä lopuksi kaikki kortit ja järjestä ne vapaasti. [Kosketusten aritmetiikassa](20261221163750_the_mathematics_of_juggling_fi.html#text-7) voit vertailla kelvollisia kehiä yksi kerrallaan. Jos seuraavaan musiikkijaksoon on vain kymmenen iskua, vie kehät [harjoitustaulukkoon](20261221163750_the_mathematics_of_juggling_fi.html#text-12). Voit tavoitella lyhyttä paluuaikaa, harvoja vaihtoja tai tiheitä kaksoiskiinniottoja. Mieti ensin, minkä äänen haluat yleisön kuulevan.

### Jongleerausta takaperin

Kirjoita lasiin `0134`. Kävele toiselle puolelle ja lue kirjoitus niin, että käännät mielessäsi yksittäiset numerot oikein päin. Saat `4310`. Kokeile kuviota paperilla. Nelonen ja kolmonen tarvitsevat kumpikin ruudun nolla.

Kuvittele, että filmi kulkee takaperin. Paluumatkan ensimmäinen heitto oli aiemmin kiinniotto. Kirjoita ennen lasin kiertämistä toinen rivi. Merkitse jokaisen määräruudun alle siihen tulevan heiton korkeus. Riviksi tulee `0314`. Pidä nollaruutu paikallaan ja lue rengasta toiseen suuntaan.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-10)

Saat `0413`. Paina painiketta kahdesti, niin alkuperäinen jono palaa samaa aloituskohtaa myöten. Heiton $i$:stä kohtaan $i + h$ paluumatka alkaa kohdasta $-(i + h)$ ja päättyy kohtaan $-i$. Matkan pituus on yhä $h$. [Ben Beeversin oppaassa](https://www.jonglage.net/theorie/notation/siteswap-avancee/refs/Ben%20Beevers%20-%20Guide%20to%20Juggling%20Patterns.pdf#page=37) on sama menetelmä eri aloituskohdalla.

Tee nyt lasiin kaksi merkkiä. Ruudun $j$ ykkönen vie ruutuun $j + 1$. Pitkä heitto vie ruutuun $j + 2$. Kun pitkän heiton pitoaika on 1,5 ja lyhyen lentoaika puoli iskua, molemmat saapuvat hetkellä $j + 0{,}5$. Merkitse tämä tapaukseksi B. Kääntöpuolella pitkä heitto lähtee kohdasta $-j - 2$ ja ykkönen kohdasta $-j - 1$. Lähtöruudut ovat vierekkäin.

[Aikaistetun heiton säännöllä](20260819100800_grip_algebra/analysis/lean/validation/short-flights.md) arvolla 1,7 ykkönen lähtee kokonaista iskua aiemmin. Naapurit lähtevät nyt yhdessä. Laske tämä tapaukseksi P. Vertaa toisen puolen lukua B vastapuolen lukuun P. [Lean-todistus](20260819100800_grip_algebra/analysis/lean/Juggling/Neighbours.lean) seuraa jokaista merkittyä paria käännöksen läpi. Muuttaaksesi kaksi kiinniottoa kahdeksi heitoksi vaihdoit lasia kääntäessäsi myös kelloa.

Etsi jokaiselle pelkän kiinniottoehdon täyttävälle kuviolle pari, joka täyttää vain irrotusehdon. Löydät sen kääntämällä ajan. [Laajemmassa haussa](20260819100800_grip_algebra/analysis/lean/validation/clocks.md) kumpaankin pinoon kertyy 25 498 kuviota. Pinot ovat yhtä suuret, koska jokaisella kuviolla on pari. Pienessä aineistossa on 312 kuviota, joissa esiintyy ykkönen. Molemmissa pinoissa on 33 kuviota ja lisäksi 33 sellaista, jotka eivät täytä kumpaakaan ehtoa. Kolmannen pinon koolle paritus ei määrää mitään. Laajemmassa haussa siihen kertyy 4 843 kuviota.

### Yhdeksän toinen puolisko

Pujota lankaan yhdeksän helmeä. Työnnä kolme itseesi päin ja kuusi poispäin. Tee sama kahdelle viereiselle langalle. Sinun puoleltasi rivi näyttää kuviolta `333`. Kierrä pöytä, niin näet `666`. Kussakin langassa on edelleen yhdeksän helmeä.

Kokeile epätasaista riviä. Ota ensimmäisestä langasta viisi helmeä, seuraavasta kolme ja viimeisestä yksi. Vastapuolella kohtaat viimeisen langan ensin. Sen kahdeksan käyttämätöntä helmeä aloittavat uuden jonon. Muista saat kuusi ja neljä. Arvaa kuvion `864` pallomäärä ennen kuin käännät kehyksen.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-11)

Kunkin numeron ja sen parin summa on yhdeksän. Myös kahden keskiarvon summa on siis yhdeksän. Se selittää pallomäärän. Tarkista vielä laskeutumispaikoista, miksi pari on aina matemaattisesti kelvollinen. Numeroi langat nollasta. Entisen langan $i$ paikka on nyt $p - 1 - i$ ja korkeus $9 - h(i)$. Uuden määräpaikan saat laskemalla

$$
(8 - (i + h(i))) \bmod p
$$

Kun peilaat kaikki vanhat määräpaikat saman pisteen suhteen, eri paikat pysyvät erillään. Käännä kehys kahdesti, niin jokainen lanka palaa paikalleen. Päättely toimii millä tahansa kokonaislukurajalla $H$, kun kussakin langassa on $H$ helmeä. Vaihda silloin kaavan kahdeksikko lukuun $H - 1$.

[Enintään kymmenen iskun laskennassa](20260819100800_grip_algebra/analysis/lean/validation/generated.json) kolmen ja kuuden pallon hyllyillä on kummallakin 66 569 kuviota, kun aloituskohdat ja toistot yhdistetään. Neljän ja viiden pallon hyllyillä on molemmilla 184 113. Yksi yhdeksän pallon kuvio näyttää jääneen vaille paria. Syötä `9` ja käännä kehys. Toisella puolella on tyhjä käsi. Laskentaan otettiin vain kuviot, joissa on vähintään yksi pallo.

### Kosketusten aritmetiikka

Aseta pöydälle neljä korttia, joissa on numerot 0, 2, 4 ja 6. Jätä nolla vasemmalle ja yritä asettaa muut kolme niin, että kukin kortti osoittaa eri paikkaan. Laske oikealle kortin luvun verran askeleita. Jatka rivin lopusta suoraan nollaan.

Ota kakkoselta kaksi askelta. Päädyt kuutoseen. Kokeile nyt kuutosta. Täysi kierros vie neljä askelta ja jäljelle jäävät kaksi tuovat kakkoseen. Loput kortit osoittavat itseensä. Jokainen paikka varataan kerran. Korttien järjestystä valitessasi löysit myös paikkojen permutaation.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-7)

Vaihda järjestykseksi `0642`. Keskiarvo on yhä kolme, ja laskeutumiskaaviossa samat kaksi paikkaa vaihtuvat keskenään. Pidä lentänyttä palloa kädessä yksi isku ennen sen vuoroa ja laske käsissä olevat pallot jokaisen iskun jälkeen. Kuviossa `0246` molemmat kädet tyhjenevät hetkeksi. Kuviossa `0642` käsissä on koko ajan yksi pallo. Vedä viiva viimeisestä kakkosesta ensimmäiseen nollaan.

Ilman ykkösiä voit laskea lyhyemmin. Aloita jokaisella iskulla yhdestä pallosta. Lisää yksi, jos kohdalla on kakkonen, ja vähennä yksi, jos seuraavana on nolla. Kakkosen pallo pysyy kädessä myös seuraavalla iskulla, jolloin se korvaa tavallisen kiinnioton. Kun nämä kumoavat toisensa, [laskukaavaan](20260819100800_grip_algebra/analysis/lean/validation/word-structure.md) jää vain kaksi vierekkäistä korttia.

Jätä pöydälle kakkonen ja nelonen ja ota pakasta toinen kumpaakin. Aseta ne järjestykseen [`2424`](../demo/holding_numerology/arithmetic.html#s=2424&k=1). Kaksinkertaista kaikki korkeudet ja kokeile sitten alkuperäisiä korkeuksia kolminkertaisina. Voit kertoa ne millä tahansa positiivisella kokonaisluvulla ja jokaiselle pallolle löytyy yhä oma paikka. Siirrä neloset vierekkäin järjestykseen `2244`. Ensimmäiseltä kakkoselta päädyt nyt neloselle, joka varaa saman paikan itselleen.

Palauta järjestys `2424` ja merkitse neloset lyijykynällä. Siirrä jokaista korttia kaksi paikkaa eteenpäin ja merkittyjä kortteja vielä kaksi lisää. Niille jäävät vapaiksi juuri ne paikat, joissa ne olivat ensimmäisen siirron jälkeen. Lisäsiirron jälkeen samojen paikkojen on siis oltava merkittyjä. Kun tämä onnistuu kerran, siirron voi toistaa miten monta kertaa tahansa. [Kahden eri korkeuden](../demo/holding_numerology/README.md#two-heights) kuvio toimii täsmälleen silloin, kun korkeuksien erotus on lyhimmän jakson pituuden monikerta. Tässä jakso `24` mahtuu riviin kahdesti.

Ota mukaan kolmas korkeus. Kuvion [`531`](../demo/holding_numerology/arithmetic.html#s=531&k=2) numeroiden summa on yhdeksän. Kun kaksinkertaistat korkeudet, saat summaksi kahdeksantoista. Senkin numerot summautuvat yhdeksäksi, vaikka nyt kaikki kolme palloa palaavat samaan paikkaan. Toimivassa kuviossa numeroiden summa on iskujen määrän ja pallojen määrän tulo. Kun lasket tulon numeroita yhteen, kunnes jäljelle jää yksi numero, saat sen digitaalisen juuren. Päällekkäisyyden huomaat vasta katsomalla korttien paikkoja.

Syötä `23456` ja kokeile kolmea järjestystä. Käsissä olevien pallojen määrät pysyvät samoina. Seuraa nyt paluuaikaa. Voit lyhentää kolmenkymmenen iskun harjoituksen kymmeneen vaihtamatta yhtäkään korttia. Vie suurempi pakka [lajittelupöydälle](20261221163750_the_mathematics_of_juggling_fi.html#text-12).

### Voiko samoilla numeroilla jongleerata toisin?

Musiikki vaihtuu kymmenen iskun päästä. Neljän pallon täytyy silloin olla lähtövuoroissaan ja saman käden valmiina aloittamaan alusta. Harjoituspaperiin on kirjoitettu viisi numeroa `23456`. Saat vaihtaa niiden järjestystä. Ehditkö ajoissa?

Viisi erilaista korttia voi asettaa riviin 120 tavalla. Yhdistä saman kehän viisi eri aloituskohtaa, niin jäljelle jää 24 kehää. Useimmissa kaksi palloa vaatii samaa ruutua. Taulukossa näkyvät kolme kelvollista kehää. Kukin niistä on kirjoitettu alkaen kohdasta, joka antaa pienimmän luvun. Valitse lyhin paluu.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-12)

Valitse `25364`. Kakkonen vie kolmoseen ja kolmonen takaisin kakkoseen. Matkaan kuluu viisi iskua. Viitonen kiertää oman kierroksensa. Kuutonen ja nelonen jakavat jäljellä olevan kymmenen iskun radan. Kymmenen kohdalla kaikki kolme rataa ja molemmat kädet ovat valmiina. Kummassakin muussa järjestyksessä pitkä kierros vie viisitoista iskua ja käsien vuorottelu vaatii vielä toisen kierroksen.

Vaihda korteiksi `022842` ja etsi vähiten vaihtoja yhden iskun pitoajalla. Kaksi järjestystä jakaa ensimmäisen sijan. Kuvittele, että jokainen pallo pitäisi harjoituksen aikana antaa kerran parille. Rajaa pysyvät pidot pois. Kuvio `028242` katoaa. Sen kolme kakkosta täyttävät joka toisen paikan ja pitävät yhden pallon koko ajan samassa kädessä. Jäljelle jää `022248`.

Haku lopettaa haaran tutkimisen heti, kun toinen kortti vaatii jo varattua paikkaa. Kaikki kortit pysyvät mukana, vaikka kokonainen jakso toistuisi. Paluuaika lasketaan lyhimmästä kirjoitusasusta. [Laajassa haussa](20260819100800_grip_algebra/analysis/lean/validation/word-structure.md) ryhmiteltiin vain lyhimmät kirjoitusasut. Kiinnioton mukavuutta kumpikaan haku ei arvioi. Syötä kymmenen iskun voittaja [liikekaavioon](20261221163750_the_mathematics_of_juggling_fi.html#part-1), ota neljä palloa ja kokeile, kumman käden haluaisit vapaaksi.

## 5. Kaikki otteet yhdellä kierroksella

Käännä heittokortit nurin ja piirrä kunkin kortin taakse pallot, joita haluat pitää käsissä yhtä aikaa. Ehditkö käydä kaikki kortit läpi ennen kuin yksikään pallo joutuu odottamaan liian kauan?

### Voiko kuution reitin jongleerata?

Leikkaa paperista viisi kiekkoa ja kirjoita jokaiseen kirjain. Pane kaksi kiekkoa pöydälle ja loput syrjään. Siirrä kerrallaan yhtä kiekkoa niin, että pöydälle jää kaksi tai kolme. Yritä käydä läpi kaikki mahdolliset parit ja kolmikot ja palata alkuun. Valitse ensin yksi syrjässä olevista kirjaimista. Kuinka kauan se voi joutua odottamaan vuoroaan?

Koko kierrokseen riittää kaksikymmentä siirtoa. Voit valita parin kymmenellä tavalla ja jättää parin ulkopuolelle yhtä monella. Näin lyhyellä reitillä jokaisen siirron on tuotava esiin uusi yhdistelmä, kunnes viimeinen siirto sulkee kierroksen. Käy läpi [kahdenkymmenen siirron reitti](20261221163750_the_mathematics_of_juggling_fi.html#text-4) ja etsi pisin odotus. Yksi kirjain on poissa seitsemän siirtoa. Pidemmällä reitillä käytät kuusi ylimääräistä siirtoa tuttuihin yhdistelmiin. Nyt jokainen kirjain palaa viimeistään viidennellä siirrolla.

Neljä siirtoa ei riitä. Katso alkuperäistä paria. Pöydälle pitäisi saada vielä kolme kirjainta, ja seuraavista neljästä siirrosta voit lisätä kirjaimen vain ensimmäisellä ja kolmannella. Kolmas kirjain pääsee pöydälle aikaisintaan viidennellä siirrolla. Lue nyt ääneen [Leanilla kirjoitettu väite](20260819100800_grip_algebra/analysis/lean/Juggling/Certificates.lean).

$$
(\exists p,\, \mathrm{Feasible}\;5\;1\;p\;d) \iff 5 \le d
$$

Kun palloja on viisi ja yksi kosketus muuttuu kerrallaan, jokin jakso $p$ täyttää aikarajan $d$ täsmälleen silloin, kun sallit vähintään viisi siirtoa. Huomaa sana ”jokin”. Tiukimmalle aikarajalle todistus antaa jakson 26. Voisitko säästää kaksi siirtoa? [Kiinniottojärjestysten läpikäynti](20260819100800_grip_algebra/analysis/lean/validation/coverings.md) sulkee pois kaikki lyhyemmät reitit. [Seitsemällä kiekolla](20261221163750_the_mathematics_of_juggling_fi.html#text-13) lyhin reitti, jolla kukin palaa seitsemässä siirrossa, vaatii 80 siirtoa. [Yhdeksällä kiekolla](20261221163750_the_mathematics_of_juggling_fi.html#text-14) voit käydä kaikissa 252 tilassa täsmälleen kerran, ja jokainen kiekko palaa yhdeksässä siirrossa. Kokeile nyt reittiä palloilla. Mitä tavallisessa siteswapissa pitäisi muuttaa, jotta saisit käsiin edes yhden näistä kolmikoista?

### Paluun geometria

Peitä kiekon keskusta kolikolla. Valitse kehä ja seuraa sen vaaleaa kaarta myötäpäivään, kunnes väri palaa. Ylhäällä joudut ehkä jatkamaan laskua piirroksen aloitusmerkin yli. Tuskin pallo palaa vain siksi, että sinä käänsit sivua.

Jokaisella viidellä pallolla on oma kehänsä. Yhdessä askeleessa vain yhden pallon tila vaihtuu. Kiinniotto lisää sen kirjaimen keskelle, irrotus poistaa sen. Pidä keskellä koko ajan kaksi tai kolme kirjainta. Pulma koskee sitä, mitkä pallot ovat käsissä yhtä aikaa. Voit ratkaista sitä viidellä kolikolla kääntämällä yhden kerrallaan.

[Avaa vuorovaikutteinen versio](20261221163750_the_mathematics_of_juggling_fi.html#lab-4)

Nosta kolikko pois. Keskelle voi tulla kymmenen erilaista paria ja kymmenen kolmikkoa. Kokeile käydä jokaisessa ja palata alkuun. Lyhyemmällä näistä kahdesta reitistä jokainen joukko esiintyy kerran kahdenkymmenen askeleen aikana. Matematiikassa tällaista kierrosta kutsutaan Hamiltonin sykliksi. Parit ja kolmikot muodostavat viisiulotteisen kuution kaksi keskimmäistä tasoa. [Torsten Mützen lauseen](https://arxiv.org/abs/1404.4442) mukaan tällainen sykli on olemassa kuution kahdella keskimmäisellä tasolla kaikissa parittomissa ulottuvuuksissa kolmesta alkaen.

Valitse kahdenkymmenen askeleen reitiltä pisin poissaolo. Laske, kuinka monta askelta kirjaimesi paluuseen kuluu. Seitsemän. Toisessa kohdassa sama pallo palaa kolmessa askeleessa. Salli nyt käynti tutussa paikassa toistamiseen. Kun reitillä on 26 askelta, jokainen poissaolo kestää viisi askelta. Lisätilasta hyötyy pisimpään odottanut pallo.

Voisitko luvata, että neljä riittää? Aloita mistä tahansa parista. Kolme kirjainta puuttuu. Ensimmäisen askeleen on oltava kiinniotto, koska irrotus jättäisi jäljelle vain yhden kirjaimen. Sitten on vuorossa irrotus, kiinniotto ja taas irrotus. Neljässä askeleessa sait kaksi tilaisuutta palauttaa kolme puuttuvaa kirjainta. Jokainen kaikki joukot kattava reitti käy parissa, joten lupaus rikkoutuu jossakin.

Viisi askelta on siis paras mahdollinen takuu näillä säännöillä. [Tarkistetut reitit](20260819100800_grip_algebra/analysis/lean/Juggling/Five.lean) ja [rajan todistus](20260819100800_grip_algebra/analysis/lean/Juggling/Certificates.lean) antavat esimerkin tällaisesta kierroksesta. [Kaikkien vaihtoehtojen tarkistus](20260819100800_grip_algebra/analysis/lean/validation/coverings.md) osoittaa, että 26 askelta on myös vähimmäismäärä. Vaikka antaisit pallon odottaa kuudennenkin askeleen, kierros ei lyhene. Askel tarkoittaa tässä yhtä kontaktin muutosta. Jotta reitistä saisi jongleerauskuvion, pitäisi vielä valita tempo, jakaa pallot käsille ja löytää sopivat lentoradat.

Pysähdy pidemmällä reitillä ensin toisen ja sitten neljännen askeleen kohdalle. Kummallakin kerralla keskellä lukee DE. Etene kummastakin kohdasta yksi askel. Ensin tulee A, toisella kerralla B. Jatkaaksesi sinun täytyy muistaa, monettako kertaa olet tässä.

Kokeile samaa valintaa seitsemällä pallolla artikkelissa [Odottamisen matematiikka](20261221163750_the_mathematics_of_juggling_fi.html#text-13). Aloita joukosta 567 ja katso, mikä pallo on odottanut pisimpään.

### Odottamisen matematiikka

Kirjoita seitsemälle paperilapulle numerot yhdestä seitsemään. Vedä eteesi laput 5, 6 ja 7. Jätä loput neljä pöydän toiselle laidalle. Liu’uta ykkönen kolmen lappusi viereen ja työnnä se saman tien takaisin. Edessäsi on täsmälleen sama näkymä kuin hetki sitten. Minkä numeron otat seuraavaksi?

Pidä kokeessa odotusrajana seitsemän. Etene askel kerrallaan. Alussa näet edessäsi numerot `567`. Toisella askeleella näet taas `567`. Ota vielä yksi askel, niin huomaat, minkä valinnan kaksi samanlaista kuvaa kätkivät.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-13)

Nyt otat kakkosen. Ensimmäisellä kerralla ykkönen oli ehtinyt olla poissa seitsemän askelta, kun lasket mukaan edellisen kierroksen lopun. Nyt kakkonen on odottanut vuoronsa. Voit seurata kunkin pallon vaiheita yhdeltä riviltä. Neliön kohdalla pallo on kädessä. Kun lasket tyhjät ympyrät neliöiden välissä, saat selville poissaolon keston.

#### Mitä kymmenellä lisäaskeleella saa?

Pöydän lähilaita vastaa nyt kaikkea, mitä sinulla on käsissäsi. Kun otat pallon kiinni, vedät yhden lapun luoksesi. Kun päästät pallon irti, siirrät yhden pois. Pidä edessäsi kolme tai neljä lappua. Kolmesta aloittaessasi joudut ensin ottamaan pallon kiinni, sitten päästämään irti ja taas ottamaan kiinni. Jokaisen vastalaidan neljän pallon on päästävä vuorollaan käteen. Ensimmäiset neljä kiinniottoa osuvat askelille 1, 3, 5 ja 7. Ainakin yksi pallo joutuu odottamaan vähintään seitsemän askelta.

Voit valita käsiisi kolme palloa 35 tavalla. Kun kädessä on neljä palloa, voit valita syrjään jäävät kolme yhtä monella tavalla. Käy läpi kaikki 70 joukkoa ja palaa alkuun. Salli yhdeksän askeleen odotus ja etsi kokeesta pisin poissaolo. Seuraa korostettua riviä nollasta yhdeksään. Ehdit käydä jokaisessa tilassa tasan 70 siirrolla, mutta yksi pallo oli poissa yhdeksän askelta.

Laske raja kahdeksaan. Kierros pitenee 80 askeleeseen ja pisin odotus lyhenee kerralla seitsemään. Yritä saada paperilapuilla aikaan kahdeksan askeleen poissaolo. Kun päästät pallon irti, seuraava askel on kiinniotto. Sen jälkeen voit ottaa pallon kiinni joka toisella askeleella. Irrotuksesta paluuseen kuluu aina pariton määrä askelia. Kahdeksannen voit käyttää toiseen palloon. Silloin et voi ottaa kiinni palloa, josta päästit irti nollahetkellä.

[Viidellä pallolla](20261221163750_the_mathematics_of_juggling_fi.html#text-4) luvut muuttuvat samaan tapaan. Kahdenkymmenen askeleen kierroksella yksi pallo odottaa seitsemän askelta. Lyhin kierros, joka takaa paluun viidessä askeleessa, vie 26 askelta. Kun olet löytänyt yhden tällaisen lyhimmän reitin, olet tietyssä mielessä löytänyt ne kaikki. Siirrä aloitusmerkkiä ja vaihda pallojen nimet samalla tavalla koko matkalla. Näin saat jokaisen lyhimmän ratkaisun viiden askeleen rajalla.

#### Kirjaa vain kiinniotot

Palaa seitsemään palloon ja seitsemän askeleen rajaan. Jaa neljälle odottavalle pallolle ne neljä vuoroa, jotka äsken laskit. Samaa numeroa ei mahdu sanomaan kahdesti. Kun tiedät neljä seuraavaa kiinniottoa, tiedät täsmälleen, mitkä neljä palloa ovat nyt poissa. Vedä ensimmäinen numero yli, kun otat pallon kiinni. Rivin toisesta päästä paljastuva uusi numero kertoo, minkä pallon päästät irti.

Tässä on koko 80 askeleen kierros neljänäkymmenenä kiinniottona. Numerot ovat nyt pallojen nimiä. Tavallisessa siteswapissa ne kertoisivat heiton korkeuden. Lue niitä kuin nimiä jonotuslistalta ja jatka viimeisen seiskan jälkeen alusta.

`1234152673415634257162351246573164723547`

Peitä kaikki numeroiden `1234` jälkeen. Näiden neljän joukosta puuttuvat `567`, juuri ne laput, jotka ovat edessäsi. Siirrä aukkoa yhden numeron verran oikealle. Näet nyt `2341`. Vertaa kokeessa seuraavia kiinniottoja askelilla nolla ja kaksi. Poissa olevien pallojen joukko on sama, joten eteesi tulee jälleen `567`. Seuraavaksi otat kiinni kakkosen. Pelkästä kädessä olevien pallojen luettelosta voi kadota tieto siitä, missä järjestyksessä odottajien vuoro tulee.

#### Miksi 78 askelta ei riitä?

Kuvittele, että lyhennät luetteloa 35 kiinniottoon. Jokaisen neljän pallon joukon pitäisi näkyä aukossa täsmälleen kerran. Kavenna aukkoa yhden numeron verran. Nyt jokaisen kolmikon pitäisi näkyä siinä täsmälleen kerran. Ensimmäinen vaatimus koskee kiinniottoa edeltävää hetkeä, toinen heti sitä seuraavaa. Matematiikassa tällaisia kehäksi suljettuja luetteloita kutsutaan [universaaleiksi sykleiksi](https://arxiv.org/abs/0809.3725). Tässä saman luettelon täytyy toimia kahdella eri aukon leveydellä.

Valitse numero ja laske, montako kertaa se esiintyy luettelossa. Merkitse määrää kirjaimella $f$. Jokainen esiintymä kulkee leveän aukon neljän kohdan kautta. Vaadituista 35 joukosta tasan kaksikymmentä sisältää numerosi, sillä sen kolme kumppania voi valita kuudesta kahdellakymmenellä tavalla. Vähennä nämä kaksikymmentä, niin saat numerosi ylimääräiset esiintymät aukossa.

$$
4f - 20 = 4(f - 5)
$$

Jokainen numero tarvitsee luettelosta vähintään viisi paikkaa. Jos yksikin nelikko toistuu, sen kaikki neljä jäsentä tarvitsevat kuudennen paikan. Pituudesta 35 hypätään siis suoraan vähintään pituuteen 39. Jos pituus on tasan 39, kaikki neljä lisäpaikkaa on käytetty. Vain yksi ja sama nelikko voi toistua. Kokeile aloittaa näistä neljästä numerosta ja sulkea kehä.

[Tyhjentävä haku](20260819100800_grip_algebra/analysis/lean/validation/coverings.md) käy läpi molemmat jäljelle jäävät lyhyemmät vaihtoehdot, 35 ja 39. Aina kun rivi pitenee, haku tarkistaa viimeiset kolme ja neljä numeroa. Lopuksi se tuo rivin alun jatkoksi ja tarkistaa liitoskohdan. Kumpikaan pituus ei kelpaa. Edessäsi olevat neljäkymmentä kiinniottoa toimivat. Lean tarkistaa [reitit](20260819100800_grip_algebra/analysis/lean/Juggling/Certificates.lean) ja [odotusaikojen parittomuuteen perustuvan tuloksen](20260819100800_grip_algebra/analysis/lean/Juggling/Deadline.lean). Lyhyempien luetteloiden poissulkeminen perustuu edelleen erilliseen hakuun.

#### Montako paluureittiä on?

Palaa neljänkymmenen numeron riviin. Ympyröi kaikki numerot, jotka esiintyvät kuudesti. Ympyröihin jää viisi eri numeroa. Kumpikin jäljelle jääneistä kahdesta esiintyy viisi kertaa. Voisiko jollakin toisella lyhimmällä reitillä jakaa työn toisin?

Jos jokin numero esiintyisi seitsemännen kerran, se kuuluisi kahdeksaan ylimääräiseen nelikkoon. Ylimääräisiä nelikoita on vain viisi. Rivin viisi vapaata paikkaa menevät siis viidelle eri numerolle. Kukin niistä kuuluu neljään ylimääräiseen nelikkoon. Aseta viisi ympyröimääsi numeroa pöydälle ja peitä vuorotellen yksi kerrallaan. Olet juuri muodostanut kaikki viisi toistuvaa nelikkoa.

Katkaise kehä juuri ennen jotakin toistuvaa nelikkoa. Kukin niistä esiintyy kahdesti, joten katkaisukohtia on kymmenen. Anna neljälle ensimmäiselle pallolle numerot tulojärjestyksessä ja viidennelle usein esiintyvälle pallolle numero 5. Numeroi loput kaksi sitä mukaa kuin ne tulevat vastaan. [Kaikkien vaihtoehtojen läpikäynti](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md) tuottaa 92 erilaista riviä. Miksi jako kymmenellä ei mene tasan?

$$
8 \times 10 + 6 \times 2 = 92
$$

Kahdeksasta reitistä saat kustakin kymmenen erilaista riviä. Kuudella muulla voit edetä kahdeksan kiinnioton verran ja numeroida pallot uudelleen niin, että luet täsmälleen saman reitin. Kymmenen katkaisukohtaa antaa kullakin tällaisella kehällä vain kaksi erilaista riviä. Kun aloituskohdan ja pallojen nimet saa valita vapaasti, reittejä jää neljätoista. Lue kukin rivi takaperin, niin voit järjestää reitit seitsemäksi pariksi.

Piirrä pöydän lähilaidalle neljä ympyrää, yksi kummankin jonglöörin kummallekin kädelle. Pysähdy heti ensimmäisen kiinnioton jälkeen ja aseta ympyröihin vasemmalta oikealle 1, 5, 6 ja 7. Aina kun työnnät lapun pois, pane seuraava ottamasi lappu juuri vapautuneeseen ympyrään. Lue rivi 80 siirron jälkeen. Siinä on nyt 5, 7, 6 ja 1. Paina sormi kuutosen päälle. Se on jo omalla paikallaan. Kolme muuta palaavat omiin käsiinsä vasta kahden lisäkierroksen jälkeen.

Piirrä vielä viides ympyrä ja jätä se aluksi tyhjäksi. Aloita laskeminen seuraavasta kiinniotosta. Kiinniotoilla 36–39 pane lappu siihen ympyrään, joka oli tyhjä jo ennen kuin työnsit edellisen lapun pois. Noudata muulloin vanhaa sääntöä. Nyt 80 siirron jälkeen tyhjäkin ympyrä on entisellä paikallaan. Yksi ylimääräinen käsi riittää [kaikilla neljällätoista kierroksella](20260819100800_grip_algebra/analysis/studies/continuation.md#which-hand-gets-the-ball), mutta sitä tarvitaan eri kohdissa.

#### Kaksi lappua lisää

Leikkaa vielä kaksi lappua ja kirjoita niihin 8 ja 9. Valitse kokeessa yhdeksän palloa ja nosta odotusraja yhdeksästä yhteentoista. Kierroksen pituus pysyy 252 askeleessa. Voit valita nelikon 126 tavalla ja viisikon yhtä monella. Tällä kertaa käyt jokaisessa tilassa täsmälleen kerran. [Kokeile, miten saat koko kierroksen 18 kiinniotosta](20261221163750_the_mathematics_of_juggling_fi.html#text-14).

Paperilla pidät neljää palloa yhtä helposti kuin kolmea. Jotta reitistä tulisi jongleerauskuvio, täytyisi vielä päättää, kuka palloja pitää, miten ne jakautuvat käsille ja paljonko aikaa muutosten välillä kuluu. [Tavallisessa kahden käden siteswapissa näillä oletuksilla](20261221163750_the_mathematics_of_juggling_fi.html#part-1) käsissä on enintään kaksi palloa. Paperilapuilla voit jatkaa koetta vielä siinäkin kohdassa, jossa kädet loppuvat kesken.

### Yhdeksän pallon kierros

Kirjoita tämä rivi paperin yläreunaan. Ympyröi kaikki kahdeksikot ja yhdeksiköt.

`125643815942675948`

Kirjoita alle toinen rivi. Jätä ympyröidyt numerot ennalleen. Lisää muihin yksi ja vaihda seitsemän ykköseksi. Toinen rivi alkaa numeroilla `23675`. Ota aina malliksi edellinen rivi, kunnes rivejä on seitsemän. Kahdeksas veisi sinut takaisin alkuun.

Kukin numero kertoo, minkä pallon otat seuraavaksi kiinni. Lue rivit peräkkäin ja palaa lopusta alkuun. Näin käyt täsmälleen kerran läpi kaikki tavat pitää käsissä neljää tai viittä palloa yhdeksästä. Viimeisenäkin irrottamasi pallo palaa yhdeksässä askeleessa. Ympyröidyt pallot tulevat vuoroon yhtä usein kuin muutkin.

#### Minkä pallon päästät ensin?

Peitä kaikki paitsi viisi ensimmäistä numeroa. Nämä viisi palloa ovat poissa käsistäsi. Sinulle jäävät `3789`. Ota ykkönen kiinni ja siirrä aukkoa yhden numeron verran oikealle. Toisesta reunasta tuli näkyviin kolmonen. Päästä kolmonen kädestäsi. Laske siitä, montako askelta kuluu kolmosen kiinniottoon. Laske jokainen kiinniotto ja irrotus omaksi askeleekseen.

Otat kiinni pallot 2, 5, 6, 4 ja lopuksi kolmosen. Viiden kiinnioton väliin mahtuu neljä irrotusta. Sama lasku pätee missä tahansa kohdassa, kunhan jokaiset viisi peräkkäistä numeroa ovat keskenään erilaiset. Kokeile rivinvaihtoa. Jatka oikeasta alakulmasta vasempaan yläkulmaan.

$$
5 + 4 = 9
$$

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-14)

#### Kaksi tapaa epäonnistua

Valitse siirroksi kaksi ja etsi ensimmäinen ongelmakohta. Kohdasta 16 alkaa jono `94834`. Mistä saisit toisen nelosen? Sinulla on vain yksi pallo numero 4. Virhe näkyy jo ennen kuin alat laskea joukkoja.

Vaihda siirroksi viisi. Kaikki 126 ikkunaa läpäisevät tarkistuksen. Etsi ensimmäinen toistuva viisikko ja siirry yksi numero taaksepäin. Kohdista 17 ja 18 alkavat `48673` ja `86734`. Nelonen poistuu toisesta reunasta ja tulee sisään toisesta. Kummallakin kerralla aloitat pallot `1259` käsissäsi. Pidit lupauksesi odotusajasta, mutta kummaltakin tasolta jäi puuttumaan seitsemän joukkoa.

Palauta siirroksi yksi. Kirjaa ennen kiinniottoa viisi puuttuvaa numeroa ja heti sen jälkeen neljä vielä puuttuvaa. Unohda järjestys joukon sisällä. Kumpikin laskuri näyttää lopuksi lukua 126. Niin monella tavalla voit valita yhdeksästä pallosta neljä tai jättää neljä pois. Joukon komplementti kertoo, mitkä pallot olivat käsissäsi.

$$
2 \times 7 \times 18 = 252
$$

Yhdellä askeleella käyt yhdessä tilassa. Kun tiloja on 252, yhtään askelta ei jää yli. [Lean-todistus](20260819100800_grip_algebra/analysis/lean/Juggling/Certificates.lean) tarkistaa suljetun reitin ja osoittaa, että 252 on pienin mahdollinen askelmäärä kaikilla vähintään yhdeksän askeleen odotusrajoilla. Tätä tiukemmalla rajalla [odotusajan alaraja](20260819100800_grip_algebra/analysis/lean/Juggling/Deadline.lean) sulkee pois kaikki kierrokset. Kokeile vaihtaa rajaa [edellisessä kokeessa](20261221163750_the_mathematics_of_juggling_fi.html#text-13). Viidellä tai seitsemällä pallolla pidempi odotus voi lyhentää reittiä. Yhdeksällä saavutit jo molemmat minimit yhtä aikaa.

#### Miksi juuri kaksi ympyrää?

Katso ensimmäisen kahdeksikon saraketta. Jokaisella rivillä otat kahdeksikon kiinni kerran siinä ja toisen kerran lähellä rivin loppua. Yhteensä kertoja on neljätoista. Valitse mikä tahansa neljästätoista sarakkeesta, joissa ei ole ympyröitä. Siinä näkyvät kaikki numerot yhdestä seitsemään kukin kerran. Jokainen näistäkin palloista tulee siis vuoroon neljätoista kertaa.

Voit jakaa vuorot tasan toisinkin. Kirjoita yhdeksän riviä, kullekin neljätoista numeroa, ja siirrä kaikkia yhdeksää numeroa. Samantapaisen idean löydät [Knuthin tehtävästä](https://arxiv.org/abs/2007.07164). Merino, Mička ja Mütze todistivat, että keskimmäiset tasot voi kiertää siirtämällä numeroita lohkosta toiseen määrätyllä tavalla. Heidän tehtävässään pallojen poissaoloajat eivät määrää paluujärjestystä. Tässä pisimpään poissa olleen pallon on palattava ensin.

[Tyhjentävä haku](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md) kattoi kummallakin säännöllä kaikki mahdolliset aloitusrivit ja tarkisti myös rivinvaihdot. Kun kaikki yhdeksän numeroa siirtyvät yhdellä, 252 askelta ja yhdeksän askeleen odotusraja eivät onnistu yhdessä. Seitsemää numeroa siirtämällä saat 56 ykkösellä alkavaa riviä. Kun saat numeroida pallot uudelleen ja aloittaa mistä tahansa, tähän perheeseen jää kaksi reittiä. Kun luet toisen takaperin ja vaihdat numeroinnin, saat toisen.

Miksi joukkoja puuttuu seitsemän kerrallaan, kun siirto on viisi? Leikkaa paperi riveittäin suikaleiksi. Saat samat seitsemän suikaletta kuin alussa, eri järjestyksessä. Vain liitoskohdan ylittävät ikkunat voivat muuttua. Joka rivillä seitsemän vaihtuvaa numeroa siirtyy taas viidellä. Tällä siirrolla jokainen numero käy vuorollaan kaikilla seitsemällä paikalla. Puuttuvaan joukkoon kuuluu ainakin yksi näistä numeroista, mutta kaikki seitsemän eivät siihen mahdu. Siksi sen mukana puuttuu kuusi muutakin joukkoa.

#### Taita paperi toisin

Paperilla näkyvät pallojen numerot. Jos haluat jongleerata tämän reitin, sinun täytyy vielä jakaa pallot käsille, valita lentoajat ja pitää välillä viittä palloa yhtä aikaa. Seuraavaa paperikoetta varten voit jakaa 126 paikkaa kolmeen 42 numeron riviin. Kierrätä numeroita kolmikoiden `123`, `456` ja `789` sisällä.

Kokeile ensimmäiseksi riviksi tätä jonoa. Seuraava rivi alkaa kakkosella, koska ykkönen vaihtuu kakkoseksi.

`124356724158376158943712658973268174956381`

Aloita laskeminen ykkösestä. Kohdasta 30 alkaa `32681`. Kohdasta 39 rivin loppuun jää enää `6381`. Ota mukaan seuraavan rivin ensimmäinen numero, niin saat `63812`. Järjestä kummankin ikkunan numerot suuruusjärjestykseen. Molemmilla kerroilla poissa ovat `12368`, joten käsiisi jäävät samat `4579`.

Voisiko jokin toinen aloitusrivi toimia? [Tyhjentävä haku](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md) sulkee pois kaikki tällaiset kolmen rivin kierrokset, kun askelia on 252 ja odotusraja on yhdeksän. Aiemmista tuloksista ja tästä hausta seuraa, että mahdolliselta uudelta ratkaisulta puuttuu kiertosymmetria, vaikka pallot saisi numeroida uudelleen.

Palaa seitsemään riviin. Jätä kaikki ykköset, kahdeksikot ja yhdeksiköt paikoilleen ja pyyhi muut numerot pois. Saat 84 tyhjää paikkaa. Kokeile täyttää ne toisin. Sekä tällä kolmikolla että kaikilla 83 muulla valinnalla [jokainen kelvollinen täydennys](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md) palauttaa alkuperäisen reitin, kun kuuden muun pallon numerot saa vaihtaa. [Entä jos jätätkin paikoilleen vain kahden pallon vuorot?](20261221163750_the_mathematics_of_juggling_fi.html#text-15)

## 6. Kuvion rekonstruointi

Anna valmis paperiliuska ystävälle ja pyydä häntä peittämään siitä suurin osa. Osaat jo rakentaa kierroksen. Kuinka paljon sinun pitää nähdä tunnistaaksesi juuri tämän kierroksen?

### Montako palloa täytyy seurata?

Merkitse kahdeksas pallo renkaalla ja kuvittele, että muut kahdeksan katoavat näkyvistä. Kuulet yhä jokaisen kiinnioton. Merkitse jokaisen äänen kohdalle piste ja vaihda piste kahdeksikoksi aina, kun näet renkaan. Ensimmäiselle kahdeksantoista merkin riville tulee kaksi kahdeksikkoa, kohtiin 7 ja 18. Seuraava rivi näyttää täsmälleen samalta.

Seitsemän rivin jälkeen tiedät yhden pallon kaikki kiinniottohetket. Kokeessa näet kaksi tapaa täyttää tyhjät kohdat. Katso kummankin rivin yhdeksättä kiinniottoa. Toisessa vaihtoehdossa saat takaisin rivin kolmannen pallon. Toisessa saat pallon, jota et ole vielä nähnyt.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-15)

#### Kello käy vain yhteen suuntaan

Aloita kumpikin havaintosarja samasta kellonlyönnistä ja lue eteenpäin. Voit vaihtaa näkymättömän pallon numeron, kunhan vaihdat sen kaikkialla. Jos otat kolmannella ja yhdeksännellä kerralla kiinni saman pallon, mikään numeronvaihto ei tee siitä kahta eri palloa. Ero säilyy, vaikka irrottaisit kaikki numerolaput.

Tässä seuraat [yhdeksän pallon kierroksia](20261221163750_the_mathematics_of_juggling_fi.html#text-14). Käsissä on neljä tai viisi palloa. Yhdellä askeleella muuttuu yksi kosketus ja odotus kestää enintään yhdeksän askelta. Kello laskee vain kiinniotot. Kahden peräkkäisen kellonlyönnin välissä päästät yhden pallon kädestäsi. Koko kierrokseen mahtuu 126 kellonlyöntiä ja 252 askelta. Numero kertoo, mikä pallo palaa. Jos lukisit numerot siteswapin heittokorkeuksina, tutkisit eri kysymystä.

Laske kellonlyönnit kahdeksikosta seuraavaan. Välit ovat vuorotellen yksitoista ja seitsemän. Lue takaperin ja valitse sopiva aloituskohta. Saat täsmälleen samat merkinnät. Yhdeksikön välit ovat vuorotellen kuusi ja kaksitoista. Seuraa ensin pelkkää yhdeksikköä ja sitten molempia yhtä aikaa. Kun luet takaperin ja kohdistat kahdeksikot, yhdeksiköt tulevat yhden paikan liian aikaisin.

Yhdeksällä pallolla laskuri vertaa kaikkia kiertosymmetrisiä optimireittejä. Saat 36 erilaista havaintosarjaa, kun otat mukaan kaikki aloituskohdat ja molemmat suunnat ja numeroit piilossa olevat pallot tulojärjestyksessä. Minkä tahansa kahden pallon täydelliset aikataulut erottavat nämä sarjat toisistaan. Jopa yksi palloista 1–7 riittää. Jos on olemassa epäsymmetrinen optimireitti, se jää tämän laskurin ulkopuolelle.

#### Kolme palloa pitää salaisuuden

Vaihda seitsemään palloon. Jätä näkyviin pallot 1, 5 ja 7. Pisteiden alta paljastuu kaksi riviä.

`1234152631745327465132741267341675246357`

`1234156241735427635124731647321675236457`

Seuraamiesi kolmen pallon vuorot täsmäävät koko kierroksen ajan. Seitsemännellä kiinniotolla ensimmäisen rivin kakkonen palaa. Toisella rivillä tulee vastaan kuudes pallo. Merkitse kakkonen renkaalla, niin vaihtoehtoja jää yksi. Poista muut kolme rengasta. Tiedät edelleen, kumman kierroksen näit.

Seitsemän pallon vertailussa ovat mukana [kaikki lyhimmät kierrokset tiukimmalla odotusrajalla](20260819100800_grip_algebra/analysis/lean/validation/symmetry.md). Neljästätoista kiertojärjestyksestä saat 368 havaintosarjaa, kun kellon aloituskohta on kiinteä. Kaikkien erilaisten sarjojen pareista 80 parilla on kolme yhteistä aikataulua. Yhdelläkään ei ole neljää. Viidellä pallolla yhteisiä aikatauluja on enintään yksi. Silloin mitkä tahansa kaksi rengasta riittävät.

#### Montako rengasta takaa vastauksen?

Aseta kaksi eri havaintosarjaa päällekkäin. Jätä jäljelle vain pallot, joiden kiinniottohetket täsmäävät alusta loppuun. Niin kauan kuin pujotat renkaat näihin palloihin, et voi erottaa sarjoja toisistaan. Merkitse kirjaimella $m$ suurinta määrää palloja, joka jää jäljelle jostakin kokoelmasi parista. Merkitse kirjaimella $r$ pienintä rengasmäärää, joka riittää riippumatta siitä, mihin palloihin renkaat pujotat.

$$
r = m + 1
$$

Ainakin yksi rengas osuu väistämättä yhteisen osan ulkopuolelle. Tämä on [Leanissa tarkistettu yleinen sääntö](20260819100800_grip_algebra/analysis/lean/Juggling/Reconstruction.lean). Soveltamista varten sinun on vielä rajattava vertailtavat sarjat ja [laskettava yhteiset aikataulut](20260819100800_grip_algebra/analysis/lean/validation/reconstruction.md). Jos saat valita etukäteen pallon, joka paljastaa eron, voit selvitä vähemmillä renkailla.

#### Kaksi rengasta ilman symmetriaoletusta

Palaa yhdeksään palloon. Tyhjennä valinta ja merkitse pallot 1 ja 3. Ne vievät yhteensä 28 paikkaa 126:sta. Unohda hetkeksi seitsemän rivin jako. Anna seitsemän muun pallon täyttää 98 tyhjää paikkaa missä järjestyksessä tahansa, kunhan kierros on lyhin mahdollinen ja odotusraja edelleen yhdeksän askelta.

Valitse yksi piilossa oleva pallo. Tiedät jo jotakin sen seurasta, vaikka et vielä tunne yhtäkään sen paikkaa. Jokaisen nelikon täytyy näkyä kerran aukossa, josta luet käsistä puuttuvat pallot. Kuinka monessa nelikossa ovat mukana valitsemasi pallo ja molemmat merkityt pallot? Tarvitset vielä yhden pallon, ja voit valita sen kuudesta jäljellä olevasta. Kun levennät aukon viiden numeron mittaiseksi, valitset kuudesta kaksi. Saat viisitoista joukkoa. Piilossa olevan pallon aikataulun on täytettävä molemmat ehdot.

[Tyhjentävässä haussa](20260819100800_grip_algebra/analysis/lean/validation/reconstruction.md) palloille 1 ja 3 jää yksi täydennys. Kokeile palloja 1 ja 2. Jälleen vaihtoehtoja on vain yksi. Siirrä aloituskohtaa kahdeksantoista kiinnioton verran. Saat saman tuloksen pareille 2 ja 4 sekä 2 ja 3. Jatka näin seitsemän vaihtuvan numeron ympäri. Sinulla on nyt neljätoista paria, jotka määräävät tämän kierroksen, vaikka sallisit kaikki mahdolliset epäsymmetriset vaihtoehdot. Muiden 22 parin osalta kysymys on ilman symmetriaoletusta vielä auki.

Jätä rengas vain ykköseen. Laskuri näyttää edelleen yhtä, mutta lue nyt sen alla oleva rivi. Tiedät, minkä symmetrisen kierroksen näit. Vielä on auki, määräävätkö nuo neljätoista merkintää yksinään loput 112 kiinniottoa.

### Kun kiinniotto jää näkemättä

Seuraa palloa 1. Saat sen kiinni ensimmäisellä ja kahdeksannella vuorolla. Kun olet nähnyt 21 kiinniottoa, jäljellä on vielä kaksi mahdollista kierrosta. Siirrä liukusäädintä yksi pykälä eteenpäin. Ykköstä ei vieläkään näy, ja nyt tiedät, kumpaa kierrosta seuraat.

Aloita samasta kohdasta kuin [edellisessä kokeessa](20261221163750_the_mathematics_of_juggling_fi.html#text-15). Ruutu vastaa yhtä kiinniottoa riippumatta siitä, kauanko kiinniottojen välillä kuluu aikaa. Yhdeksällä pallolla valitset 36 lyhimmän kiertosymmetrisen kierroksen joukosta. Pallo saa odottaa enintään yhdeksän kontaktimuutosta. Voit numeroida pallot kerran uudelleen. Lähtökohta pysyy paikallaan.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-16)

#### Pisteen ja aukon ero

Peitä peukalolla ruutu 22. Toinenkin kierros on taas mahdollinen. Siinä saisit juuri nyt kiinni ykkösen. Piste sulkee sen vaihtoehdon pois. Peukalon alla voisi olla kumpi merkki tahansa.

Jätä näkyviin vain vuorot `1, 32 ja 40`. Saat jokaisella niistä kiinni ykkösen. Tunnistat kierroksen edelleen. Kokeile peittää mikä tahansa näistä kolmesta ruudusta. Ykkösen neljästätoista kiinniotosta voi valita 91 paria, ja jokaiseen pariin sopii useampi kierros. Kolmikoita on 364, ja niistä `197` riittää tunnistamiseen. Jos kirjaat pelkät ykkösen kiinniotot, ensimmäinen ratkaiseva kolmikko täyttyy vuorolla 40.

Anna nyt jonkun muun valita, mitä hän peittää. Aseta koko nauha vuorotellen jokaisen muun kierroksen viereen ja kokeile vuorollaan jokaista sen palloa ykköseksi. Laske, monessako ruudussa nauhat eroavat. Pienin määrä on 16. Kilpaileva kierros sopii havaintoihisi vasta kun peität jokaisen eron. Kun aukkoja on yksi vähemmän kuin eroja, tunnistus onnistuu varmasti.

$$
16 - 1 = 15
$$

Kummassakin nauhassa on neljätoista merkkiä. Jokaista puuttuvaa merkkiä vastaa yksi ylimääräinen merkki toisessa kohdassa. Lähimmästä vaihtoehdosta puuttuu siis kahdeksan havaitsemaasi kiinniottoa. Vaikka menettäisit mitkä tahansa seitsemän havaintoa, loput seitsemän riittäisivät. Jos vaihdat palloon 8, täydelliseenkin havaintosarjaan sopii kaksi kierrosta.

#### Entä jos symmetriaa ei vaadita?

Säilytä ykkösen kaikki neljätoista merkkiä. Yritä sijoittaa toinen pallo tyhjiin ruutuihin. Sen peräkkäisten kiinniottojen välin pitää olla vähintään kuusi vuoroa myös kierroksen vaihtuessa. Laske sitten jaksot, joissa molemmat pallot esiintyvät. Neljän kiinnioton jaksoja pitää löytyä 21 ja viiden kiinnioton jaksoja 35. Nämä ehdot sallivat toiselle pallolle vielä `71 109 406 270` aikataulua. Kuinka monen rinnalle mahtuu seitsemän muuta palloa? Ykkösen riittävyys yksin jää tässä avoimeksi.

Kokeile seurata palloja 3 ja 4 yhdessä. Vaikka hyväksyisit myös epäsymmetriset kierrokset, ensimmäiset `111` ruutua määräävät näiden kahden pallon loput viisitoista ruutua. [Aiemman haun](20260819100800_grip_algebra/analysis/lean/validation/reconstruction.md) perusteella saat niistä muiden seitsemän pallon aikataulut. Lyhyempikin havaintojakso saattaa riittää. Täydellisestä kahden pallon sarjasta voit myös kadottaa minkä tahansa yksittäisen ruudun. Laske vain, montako merkkiä kummastakin väristä puuttuu neljästätoista.

#### Kaksi kättä samalla iskulla

Seuraa kolmatta palloa tavallisissa siteswap-kuvioissa `3` ja `423`. Kun aloitat laskemisen nollasta, heität kolmannen pallon kummassakin kuviossa vuorokäsin kuuden iskun jakson iskuilla 2 ja 5. Voisit seurata sitä loputtomiin. Kuvioiden erottamiseksi sinun on katsottava muualle.

Kuvioissa `(4,4)` ja `(4x,4x)` kaikki neljä palloa saapuvat samoina pareina samoilla iskuilla. Merkitse muistiin vastaanottava käsi, niin huomaat pallojen vaihtavan kättä jälkimmäisessä kuviossa. Multipleksissa `[33]` kaksi palloa lentää yhdessä samaan käteen. Kirjaa yksi aika ja molemmat pallot. Sekarytmissä `41x(4x,3)` heität iskulla 2 kaksi palloa yhtä aikaa, vaikka vain yksi saapui siihen heittoon ilmasta. Toinen oli jo kädessäsi.

[Kirjoitusohjeesta](https://jugglinglab.org/html/ssnotation.html) näet, miten annat kuvion animaattorille. Kymmenessä esimerkissä Juggling Lab ja Lean-malli antoivat kaikkina 312 tarkasteluhetkenä saman tuloksen siitä, mitkä pallot olivat käsissä. Vertailua varten on sovittava myös pitoajasta ja siitä, irtoaako pallo kädestä lyhyessä heitossa.

#### Missä on kuuden pallon keskikohta?

Pidä käsissä kolmea palloa kuudesta. Jos otat yhden kiinni, käsissä on neljä palloa. Jos sen sijaan päästät yhdestä irti, jäljelle jää kaksi. Kun haluat käydä kaikki yhdistelmät läpi yksi kontaktimuutos kerrallaan, voit sallia käsissä joko kaksi tai kolme palloa taikka kolme tai neljä palloa. Kummassakin tapauksessa lyhin kierros vie tiukimmalla mahdollisella odotusrajalla `48` muutosta. Ensimmäisessä vaihtoehdossa odotusraja on seitsemän muutosta, toisessa viisi.

Valitse yksi pallo. Käsien ulkopuolella voi olla kaksikymmentä eri kolmikkoa, joista kymmenessä on mukana valitsemasi pallo. Tiukalla odotusrajalla sen jokainen merkintä kiinniottojen sarjassa kuuluu kolmeen peräkkäiseen kolmikkoon. Kolmella merkinnällä kattaisi vain yhdeksän. Tarvitset siis jokaiselle pallolle ainakin neljä merkintää. Jokaista kiinniottoa kohti on yksi irrotus, ja [molemmat esimerkit](20260819100800_grip_algebra/analysis/lean/validation/observations.md) saavuttavat alarajan.

$$
6 \times 4 \times 2 = 48
$$

Valitse kokeessa neljä palloa. Kun käsissä on kaksi tai kolme palloa, ykkösen seuraaminen jättää 22 vaihtoehdosta jäljelle kolme. Vaihda sääntöä niin, että käsissä on yksi tai kaksi palloa. Nyt kuudesta vaihtoehdosta jää kaksi. Molemmissa esimerkeissä kakkosen seuraaminen ykkösen rinnalla ratkaisee valinnan.

Kuudella pallolla suuremmasta joukosta voi olla helpompi karsia vaihtoehtoja. Kun käsissä on kolme tai neljä palloa, [haun](20260819100800_grip_algebra/analysis/lean/validation/observations.md) ensimmäisessä esimerkissä ykkösen ja kakkosen seuraaminen jättää 598 680 kierroksesta jäljelle kolme. Kun käsissä on kaksi tai kolme palloa, vastaavassa esimerkissä jää 8 184 kierroksesta jäljelle seitsemän. Molemmissa tapauksissa kolmannen pallon seuraaminen ratkaisee valinnan. Vaihtoehtojen alkuperäisestä määrästä on siis vaikea päätellä, montako jää jäljelle.

#### Putosiko pallo?

Kuvittele, että ensimmäinen kiinniotto hukkuu meluun mutta kuulet kaskadin toisen ja kolmannen kiinnioton. Neljännellä vuorolla ensimmäisen pallon pitäisi palata. Jos se vieri pois, alun tyhjä ruutu vaikuttaa myös kaikkiin sen myöhempiin vuoroihin. Merkitse pudotus ja pallon nostaminen erikseen ja etsi seuraava tasaisen rytmin jakso.

[Benjamin Outram](https://www.benjaminoutram.com/writing/juggling-motion-tracking-data-free-download/) seurasi kolmen pallon ja kahden käden liikettä OptiTrackilla Keion yliopistossa. Hän käytti aineistoa VR-pelissä Neutrino. Animaatiojakson `cL.csv` 30 kuvaa kattavat kuudesosan kaskadin kierrosta. Tiedosto antaa sijainnit ilman tietoa kiinniotoista. Tiedostossa `cR.csv` näet liikkeen peilikuvana.

Ensimmäinen kuva antaa lähtötilanteen. Kirjaa uudet pallon ja lähimmän käden parit, joiden etäisyys alittaa rajan tiedoston yksiköissä. Rajalla 0,11 saat pallon 1 vasemmalla. Rajalla 0,14 saat ensin pallon 3 oikealla ja sitten pallon 1 vasemmalla. Rajalla 0,17 saat vain pallon 3. Pallo 1 on jo alussa rajan sisällä.

Raja vaikutti havaintosarjaan kaikissa 68 jaksossa. Ruutuun 22 merkityn pisteen voit tarkistaa, jos joku merkitsee kiinniotot, irrotukset ja pudotukset erikseen samaan aikaan kuvatulle videolle.

### Kymmenen iskua kuvion tunnistamiseen

Peitä kahden paperiliuskan viimeinen sarake. Kummankin liuskan kaksi ensimmäistä iskua ovat tyhjiä. Sitten otat kiinni ja heität vuorotellen pallot A, B, C ja taas A. Kahden tyhjän iskun jälkeen B palaa. Olet nähnyt yhdeksän iskua ja voisit yhä vaihtaa liuskat keskenään kenenkään huomaamatta.

Siirrä ensimmäinen liukusäädin kymmeneen. Ennen pudotusta seuraava pallo on C. Siirrä sitten toista säädintä. Uuden aloituksen jälkeen saatkin pallon A. Ensimmäisen liuskan kuvio on `003555` ja toisen `003564`. Erotat ne tietämättä edes, mikä pallo vieri pois.

[Siirry kokeeseen](20261221163750_the_mathematics_of_juggling_fi.html#lab-17)

#### Mitä yhdellä iskulla näkee?

Aloita kummallakin liuskalla nollasta. Yläkirjain kertoo, minkä pallon otit kiinni tätä iskua varten. Alakirjain kertoo, minkä heitit. Tässä kokeessa kiinniotto tapahtuu puoli iskua ennen sovittua vuoroa. Kakkosella pallo pysyy kädessä. Pidä kirjaimet samoina koko liuskan ajan. Tauon jälkeen saat nimetä pallot uudelleen.

Valitse kuusi numeroa nollasta kuuteen niin, että niiden summa on kahdeksantoista. Numeroita saa toistaa. Hyväksy rivi, jos kaikki kuusi laskeutumispaikkaa osuvat ympyrän eri ruutuihin. Näin saat `883` kolmen pallon siteswapia. Aloituskohta merkitsee. Kaskadin voit kirjoittaa `333333`, sillä lyhyemmänkin jakson toistot kelpaavat.

Valitse `423423` ja näytä 36 iskua. Se on kaikkien näiden nimetyillä palloilla kirjattujen sarjojen yhteinen jakso. Pelkkien kiinniottoaikojen perusteella 883 riviä jakautuvat 51 ryhmään. Kun lisäät heittoajat, ryhmiä on 192. Jos kirjaat pelkät kiinniotot palloittain, saat 475 ryhmää. Havaitsemiisi kiinniottoihin sopii yhä neljä kuviota. Katso, milloin käsi avautuu kussakin niistä.

#### Kahdeksan ruutua kymmenestä

Palauta molemmat kirjainrivit. Kymmenen peräkkäistä iskua erottaa kaikki luettelon kuviot. Voit jopa peittää iskut 3 ja 7. Samat kahdeksan ruutua riittävät jokaiselle kuviolle. Valitsitpa etukäteen mitkä seitsemän ruutua tahansa, ainakin kaksi kuviota jää erottamatta, vaikka sijoittaisit ruudut kuinka kauas toisistaan.

Miksi kymmenen? Seuraa iskulla 3 heittämääsi palloa. Jopa kuutonen tuo sen takaisin iskulle 9. Jos heität pallon iskulla 4 eikä se ehdi palata, heitto voi olla vain kuutonen. Nyt vain viimeisen numeron heittokorkeudelle voi jäädä kaksi vaihtoehtoa. Niiden ero on yksi. Summan pitää olla kahdeksantoista, ja tyhjän ruudun vaihtaminen pidoksi muuttaisi summaa kahdella. [Koko päättelystä](20260819100800_grip_algebra/analysis/lean/validation/recovery.md) näet myös, miten pitojen paikat selviävät.

[Yhdeksän pallon kokeessa](20261221163750_the_mathematics_of_juggling_fi.html#text-16) tiesit etukäteen, minkä kierroksen halusit tunnistaa. Ykköstä seuraamalla löydät tasan 350 kolmen vuoron yhdistelmää, jotka erottavat sen 36 symmetrisestä vaihtoehdosta. Niistä 197:ssä saat ykkösen kiinni kolmesti. Muissa 153:ssa saat sen kahdesti ja näet kerran jonkin muun pallon. Tässä kokeessa sinun on valittava kaikille yhteiset ruudut ennen kuin tiedät, mitä sinulle esitetään.

#### Väärän kirjaimen hinta

Kirjaa molemmat kirjaimet 36 iskulta. Vaikka valitsisit pallojen nimet mahdollisimman suotuisasti, kaksi eri kuviota eroaa ainakin kuudessa sarakkeessa. Peitetty sarake voi piilottaa yhden eron. Väärä kirjain voi viedä askeleen kauemmas oikeasta vastauksesta ja samalla askeleen lähemmäs toista vaihtoehtoa. Kun virheellisiä sarakkeita on $e$ ja tunnettuja aukkoja $s$, [virheenkorjauksen sääntö](https://pages.jh.edu/bcooper8/sigma_files/6-451-spring-2005/contents/lecture-notes/chap6.pdf#page=14) takaa yksikäsitteisen tuloksen seuraavalla ehdolla.

$$
2e + s < 6
$$

Kokeile kahta virhettä ja yhtä aukkoa. Kummallekin liuskalle löytyy yhä yksi paras osuma. Näet rajan vertaamalla kuvioita `000666` ja `001566`. Kun sovitat nimet yhteen, kuviot eroavat vain iskuilla 2, 8, 14, 20, 26 ja 32. Kopioi näistä kolme ensimmäistä saraketta toiselta liuskalta ensimmäiselle. Nyt kumpikin alkuperäinen kuvio on yhtä lähellä tulosta.

Kuinka kauan sinun on seurattava kuviota saadaksesi varman vastauksen? Virheettömällä sarjalla riittää kymmenen iskua. Jos sallit vähintään yhden virheen tai aukon, saat tässä luettelossa tarvittavan havaintojakson tarkan pituuden $L$ seuraavasta kaavasta.

$$
L = 6(2e + s + 1)
$$

Yksi aukko vaatii kaksitoista iskua. Yksi väärin kirjattu sarake vaatii kahdeksantoista. Sen jälkeen kuusi lisäiskua takaa aina yhden eron lisää. Saat [tuloksen pidemmille sarjoille](20260819100800_grip_algebra/analysis/lean/validation/recovery.md) yhdistämällä kahdentoista ja kahdeksantoista iskun jaksoja.

#### Tallenteen katkos

Palauta liuskat alkutilaan. Yhdeksän iskua kummallakin puolella jättää kaksi vaihtoehtoa ennen pudotusta ja kaksi sen jälkeen, yhteensä neljä paria. Paljasta kymmenes isku vain toiselta puolelta. Jäljelle jää kaksi paria. Kun paljastat sen molemmilta puolilta, jäljelle jää yksi. Tämä onnistuu, koska merkitsit katkoksen rajat ja sallit minkä tahansa kuvion jatkoksi minkä tahansa toisen. Nämä oletukset näkyvät [Lean-todistuksessa](20260819100800_grip_algebra/analysis/lean/Juggling/Reconstruction.lean).

Poista raja kahden kymmenen iskun liuskan välistä. Kun kuviota `003555` seuraa `003564`, yhdeksästätoista jakokohdasta vain yksi sopii. Kokeile seuraavaksi kuvioita `333333` ja `531531`. Siirrä kaskadin viimeinen isku toiselle liuskalle. Nyt sinulla on yhdeksän iskua kuviota `333333` ja yksitoista iskua kuviota `153153`. Kaikki kirjaimet pysyivät paikoillaan. Pidempikään tallenne ei ratkaise, kummalle puolelle tuo isku kuuluu.

Kun jakokohta on tiedossa, voit nimetä molemmat kuviot. Kummalla kädellä nostit pallon? Sen selvittämiseen tarvitset juuri ne kuvat, jotka leikkasit pois liuskojen välistä.

### Voiko sävelmää vaihtaa kesken lennon?

Avaa [Grip Algebra](../demo/grip_game/index.html), valitse Soitto ja säädä tempoksi 120 iskua minuutissa. Kuuntele ensin Kädet ja sitten Esineet. Naputa ensimmäisessä tahdissa yhden käden rytmiä. Seuraa toisessa tahdissa vain yhden pallon säveliä. Tasainen syke on siirtynyt kädeltä pallolle. Kummassakin kahden sekunnin tahdissa on kymmenen irrotusta. Sävelmää voit vaihtaa milloin vain. Milloin pallot ehtivät mukaan?

Jaa kumpikin tahti kuuteenkymmeneen aika-askeleeseen ja aloita laskeminen nollasta. Rytmissä H kädet toimivat tasaisin välein, rytmissä O kukin pallo lähtee tasaisin välein. Pidä palloa kiinnioton jälkeen neljä askelta. Askeleella 55 molemmat kätesi ovat kummassakin rytmissä tyhjät. Etsi B. Rytmissä H ehdit odottaa sitä oikeaan käteen vielä 16 askelta. Rytmissä O aikaa on vain seitsemän askelta.

[Avaa koe](20261221163750_the_mathematics_of_juggling_fi.html#lab-18)

Valitse ”Seuraavat tapahtumat” ja kokeile paria 49 / 25. Yhden askeleen kuluttua B lähtee vasemmasta kädestäsi. Seitsemän askeleen kuluttua otat A:n kiinni vasemmalla ja C:n oikealla. Kaikki kolme tapahtumaa sopivat kumpaankin rytmiin. Kun B lähtee, sinun on valittava suunta. Jos jatkat rytmissä H, otat sen kiinni oikealla 21 askeleen kuluttua. Jos vaihdat rytmiin O, otat sen kiinni vasemmalla 16 askeleen kuluttua.

Pidä pitoaikana neljä askelta ja vertaa merkkejä. Kumpikaan kuvio ei käy tilassa κ. Yhdistä H:n 28 askelta tilassa α kaikkiin O:n 32 askeleeseen samassa tilassa. Tilassa ακ luvut ovat päinvastoin. Saat yhteensä 1 792 paria. Jos käsissä pitää olla yhtä monta palloa, jäljelle jää 1 376 paria. Jos vaadit vielä, että pallot ovat samat, mutta sallit käden vaihtua, pareja jää 1 120.

Vertaa kaikkia askelpareja heti kyseisen askeleen tapahtumien jälkeen. Pareja on 3 600. Niistä 1 024:ssä samat pallot ovat samoissa käsissä. Vain pareissa 48 / 24 ja 49 / 25 jokaisen nimetyn pallon seuraava tapahtuma, käsi ja odotusaika täsmäävät. Nämä kaksi hetkeä kuuluvat samaan vaihtoväliin. Jos saat vaihtaa A:n ja C:n nimet keskenään koko loppuajaksi, löydät vielä kymmenen paria alkaen parista 20 / 26.

Lyhennä pitoaika yhteen askeleeseen. Nyt ote täsmää 2 715 parissa. Nimettyjen pallojen kaksi vaihtokohtaa pysyvät paikoillaan. Syyn löydät kirjaamalla kunkin pallon seuraavan irrotuksen. Jos seuraava tapahtuma on kiinniotto, lisää jäljellä olevaan aikaan yhteinen pitoaika. Jos se on irrotus, tiedät jo vastauksen. Voit laskea myös toiseen suuntaan millä tahansa molempiin rytmeihin sopivalla yhteisellä pitoajalla. [Todistuksessa](20260819100800_grip_algebra/analysis/lean/Juggling/Switching.lean) pallo pysyy kiinniottavassa kädessä irrotukseen asti.

Vertaa nyt neljän ja viiden askeleen pitoaikoja. Neljän askeleen pidolla molemmat kätesi ovat tyhjinä rytmissä H yhteensä 28 askelta ja rytmissä O 32. Viiden askeleen pidolla luvut ovat 20 ja 26. Ero on tässä tempossa viidesosasekunti. Kokeile kuutta. Ero pienenee taas. Heti kun pitoaika ylittää viisi askelta, rytmissä H neljä uutta pitoparia alkaa osua ajallisesti päällekkäin. Siksi aika, jonka molemmat kädet ovat tyhjinä, lyhenee rytmissä H hitaammin kuin rytmissä O. Näillä rytmeillä ero on suurimmillaan tasan viiden askeleen kohdalla, vaikka käyttäisit myös askelten murto-osia.

Palauta pitoajaksi neljä askelta. Parissa 49 / 25 A:n lento kestää rytmissä H yksitoista ja rytmissä O kahdeksan askelta. Molemmissa lentoa on jäljellä seitsemän askelta. Kun painovoima on vakio ja pallo lähtee ja saapuu samalle korkeudelle, pidempi lento päättyy suurempaan pystynopeuteen. Vaadi myös samat pystynopeudet kiinniottohetkellä, niin viimeisetkin kaksi merkkiä katoavat. [Laskelmassa](20260819100800_grip_algebra/analysis/studies/README.md) saat valita seuraavan heiton suunnan vapaasti. Ulottuvuuden, törmäysten ja reaktioajan vaikutusta voit tutkia oikeilla palloilla.

### Kolme muutosta ja kolmas kello

Aseta rivit `0246135` ja `2640135` päällekkäin. Lue ylempää riviä toisella kädellä ja alempaa toisella. Kumpikin käsi heittää takaisin itselleen, yksi numero iskua kohti. Kakkonenkin on heitto. Ensimmäisellä iskulla heittää vain alarivin käsi, neljännellä vain ylärivin käsi. Muilla viidellä iskulla molemmat heittävät. Jos annat molemmat rivit samalle kädelle ja siihen mahtuu kaksi palloa, saat viisi multipleksiheittoa. Kummassakin tulkinnassa kiinniottovuorot täsmäävät. Lentoradoille on vielä löydettävä tilaa.

Kuinka vähän yläriviä olisi voinut muuttaa? Pidä jokainen korkeus nollasta kuuteen mukana tasan kerran. Jos vaihdat kahden kortin paikkaa, uuden heiton määränpääksi ei käy kumpikaan vapautuneista ruuduista. Kolmella kortilla pääset jo eteenpäin. Kierrätä paikkojen 0, 1 ja 3 kortteja yhden askeleen verran, niin saat alarivin.

[Avaa koe](20261221163750_the_mathematics_of_juggling_fi.html#lab-19)

Ylärivi syntyy, kun etenet seitsemän ruudun kehällä kaksi askelta kerrallaan. Valitse kertoimeksi yksi. Kaikki neljätoista vaihtoehtoa katoavat. Nelosella ne palaavat. Kun kehällä on $n$ ruutua, lähde nollasta ja etene aina $a$ askelta. Heittokorkeuksien pitää käydä kerran jokaisessa ruudussa. Määränpäät etenevät puolestaan $a+1$ askelta. [Tarkista kumpikin askelpituus](20260819100800_grip_algebra/analysis/lean/Juggling/Hybrid.lean) erikseen. Sillä ja jakson pituudella saa olla vain yksi yhteinen positiivinen tekijä, luku yksi. Kolmen kortin muutosten määrän saat laskemalla vielä yhden suurimman yhteisen tekijän.

$$
g=\mathrm{gcd}(n,a^2+a+1)
$$

$$
N=\frac{n(g-1)}{3}
$$

Kokeile yhdeksää ruutua. Voit edetä yhden, neljä tai seitsemän askelta kerrallaan. Kaikilla kolmella kertoimella saat kuusi vaihtoehtoa. Valitse epälineaarinen rivi, niin saat viisitoista. Yhdentoista ruudun kehällä kaikki yhdeksän sallittua kerrointa antavat nollan, mutta epälineaarinen rivi antaa kuusi. [Laskennassa](20260819100800_grip_algebra/analysis/studies/hybrids.md) aloitusisku pysyy paikallaan, vaikka nollakortti voi siirtyä.

Palaa yhdeksän ruudun kehälle ja valitse askeleeksi yksi. Peitä paikat 0, 3 ja 6. Voit kierrättää piilossa olevia kortteja kumpaan suuntaan tahansa. Alkuperäinen järjestys mukaan lukien saat kolme mahdollista tulkintaa. Siksi kuutta muutosta vastaa tällä rivillä vain kolme monitulkintaista paikkakolmikkoa. Epälineaarisella rivillä 84 mahdollisesta kolmikosta 12 kätkee vähintään yhden vaihtoehdon. Jos peität vain kaksi paikkaa ja tiedät, mitkä kortit peliin kuuluvat, saat aina selville koko rivin.

Voitko päätellä muutosten määrästä, kuinka monen eri kolmikon alle vaihtoehdot kätkeytyvät? Viidentoista iskun jaksolla [kahdella rivillä](20260819100800_grip_algebra/analysis/studies/overlap.md#words-and-erased-positions) on kummallakin viisi vaihtoehtoa. Toisella rivillä ne piilevät viiden eri korttikolmikon alla. Toisella riittää neljä kolmikkoa, sillä yksi niistä kätkee kaksi vaihtoehtoa.

Yhdistä yhdeksän iskun epälineaarinen rivi alun seitsemän iskun riviin. Valitse kullakin iskulla korkeus niin, että sen jakojäännökset yhdeksällä ja seitsemällä ovat juuri näiden rivien luvut. Saat 63 iskun kierroksen, jossa kolmen kortin muutoksia on 861. Parhaalla vakioaskeleella niitä on vain 420. Voit jatkaa samalla tavalla korvaamalla seitsemän esimerkiksi luvuilla 49, 343 ja edelleen kaikilla seitsemän korkeammilla kokonaislukupotensseilla.

Peitä nyt kellokuvan alin raita. Kolmesta otteesta kukin kestää oman kierroksensa ensimmäisen kolmanneksen. Kun taajuudet ovat $1$, $\sqrt{2}$ ja $1+\sqrt{2}$, mitkä tahansa kaksi palloa ovat pitkällä aikavälillä yhtä aikaa otteessa yhdeksäsosan ajasta. Kuinka usein kaikki kolme osuvat yhteen?

Paljasta alin raita. Kun kaikki kolme aloittavat yhdessä, yhteisen ajan osuus lähestyy arvoa $\frac{1}{18}$. Siirrä C:tä kolmasosakierros eteenpäin, niin alin raita pimenee kokonaan. Aina kun A ja B ovat molemmat otteessa, niiden vaiheiden summa jää alle kahden kolmasosan. Kun lisäät summaan kolmasosan, C:n ote on jo päättynyt. Viiden kuudesosan siirrolla yhteinen osuus saavuttaa suurimman mahdollisen arvonsa $\frac{1}{12}$.

Seuraa riviä ακ, kun siirrät C:n vaihetta. Raja-arvo pysyy kahdessa kolmasosassa. Laske parit, joissa toinen pallo on otteessa ja toinen vapaana. Sekatilassa tällaisia pareja on aina kaksi, tiloissa α ja κ ei yhtään. Mittaa jokaisesta parista aika, jonka pallot ovat eri tiloissa. Laske ajat yhteen ja jaa summa kahdella. Tämä [kolmen pallon sääntö](20260819100800_grip_algebra/analysis/studies/signs.md) toimii lyhyessäkin tallenteessa. Tässä kukin pallo on otteessa osuuden $d$ kierroksestaan, ja pitkällä aikavälillä parin yhteinen osuus lähestyy näiden osuuksien tuloa. Sekatilan osuus lähestyy siis arvoa $3d(1-d)$. Minkä κ voittaa, sen α menettää.

Palauta C:n vaiheeksi kolmasosa. Pidennä kaikkia otteita liukusäätimen yhden askeleen verran. Vaihe säätyy mukana niin, että yhteinen aika jää mahdollisimman lyhyeksi. Kaikkien kolmen yhteisen ajan osuus lähestyy silti arvoa $\frac{1}{1600}$. Viiden kierroksen kuvassa näin lyhyt hetki voi jäädä huomaamatta. Palauta pitoaika siirtämällä säädintä yksi askel takaisin.

Vaihda viimeiseksi taajuudeksi $\sqrt{3}$. Jokaisen parin yhteinen osuus on edelleen yhdeksäsosa. Kaikkien kolmen yhteinen osuus lähestyy nyt arvoa $\frac{1}{27}$ riippumatta siitä, mistä vaiheesta C aloittaa. Kokeile vielä taajuutta $\sqrt{8}$. Nyt C kiertää täsmälleen kaksi kierrosta jokaisella B:n kierroksella. Pelkistä juurimerkeistä on vaikea päätellä, mitkä otteet voivat osua yhteen.

Kokeile paperilla neljää palloa. Kirjoita kaikki 16 tilaa muistiin. Valitse ensin tilat, joissa otteessa on parillinen määrä palloja. Tallenna kutakin yhden aika-askeleen verran. Tee sama parittomille määrille. Peitä mikä tahansa pallo. Jäljelle jäävillä kolmella näet kummassakin tallenteessa jokaisen yhdistelmän kerran, vaikka järjestys voi vaihtua. Silti ensimmäisessä tallenteessa sekatilaa on kuusi askelta ja toisessa kaikki kahdeksan. Yhdeksällä pallolla kaikkien kahdeksan pallon ryhmien tilajakaumat riittävät sekatilan aikaosuuden laskemiseen. Seitsemän pallon ryhmät eivät aina riitä.

Yritä nyt toteuttaa kumpikin neljän pallon tallenne niin, että otat kiinni tai päästät irti vain yhden pallon kerrallaan. Jo ensimmäinen liike vaihtaa käsissä olevien pallojen määrän parillisesta parittomaksi tai päinvastoin. Kummassakaan luettelossa ei ole sopivaa seuraavaa tilaa. Jos palaat yhden pallon muutoksilla lähtötilaan ja kaikki askeleet kestävät yhtä kauan, joka toinen askel alkaa parittomasta pallomäärästä. Silloin [kuuden parin tiedot riittävät](20260819100800_grip_algebra/analysis/studies/closed_observations.md) sekatilan aikaosuuden laskemiseen. Jos kaksi palloa saa vaihtaa tilaa yhtä aikaa, edes kaikkien neljän kolmikon tiedot eivät aina riitä.

### Sauma palaa näkyviin

Käännä käsien kuvaa hieman. Kahden radan näennäinen risteys voi muuttua, vaikka jokainen sovittu vuoro pysyy ennallaan. Kuvassa korkeus noudattaa paraabelia ja kolmiulotteinen asetelma heijastetaan tasoon. Pallojen keskinäisiä törmäyksiä ei tarkisteta. Parijongleerauksessa ruudun numeron rinnalle tarvitaan vastaanottaja ja käsi. Yhdessä ruudussa voi myös lähteä useita palloja kerralla. Siksi [muodollisessa aikataulussa](20260819100800_grip_algebra/analysis/lean/Juggling/Realization.lean) saapumisten ja lähtöjen määrät täsmäytetään joka paikassa ja hetkessä, minkä jälkeen tarkistetaan jokaisen pallon oma reitti.

Seuraavassa kokeessa kädet voisivat pysyä hieman eri tahdissa. Kuvaa `13` sivulta ja merkitse jokaisen kiinnioton aikaisin ja myöhäisin mahdollinen kuva. Jätä järjestys avoimeksi siellä, missä aikavälit menevät päällekkäin. Kuinka paljon epäsymmetriaa välittömän paluun testi sietää? Nämä laskut jättävät kysymyksen auki.

Ota teipattu pallo. Kuutosella pallo lähtee taas samasta kädestä. Missä sauma on nyt? Pyöräytä palloa hieman sormissasi ja toista koko esitys. Kosketusten matematiikka pysyy ennallaan. Sauma saattaa asettua suoraan sormen alle. Jos haluat ennustaa, mihin suuntaan se osoittaa, jätä vihkon seuraavalle sivulle tilaa pyörimiselle.

## Kokeile omaa kuviota

Kokeile samaa kuviota laskimessa ja animaattorissa tai vertaa sitä omaan videotallenteeseesi.

- [Holding Calculator](../demo/holding_calculator/index.html)
- [Holding Topology Animator](../demo/holding_topology_animator/index.html)
- [Holding Topology FM-1](../demo/holding_topology_fm1/index.html)
- [Juggling Video Lab](../demo/juggling_video/index.html)
