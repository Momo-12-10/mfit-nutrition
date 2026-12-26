/* MFit v230 food table: average values per 100 g or 100 ml, compiled for MFit. Packaging values always win.
   name|kcal|protein|carbs|fat|fiber|sugar|usual portion in g/ml|portion name */
(function(){
'use strict';
const RAW=`#Obst
Apfel|52|0.3|11.4|0.2|2.4|10.4|150|Stück
Birne|57|0.4|12.4|0.1|3.1|9.8|160|Stück
Banane|89|1.1|20.2|0.3|2.6|12.2|120|Stück
Orange|47|0.9|9.4|0.1|2.4|9.4|150|Stück
Mandarine|53|0.8|11.5|0.3|1.8|10.6|70|Stück
Clementine|47|0.9|10.3|0.2|1.7|9.2|70|Stück
Grapefruit|42|0.8|9.1|0.1|1.6|6.9|250|Stück
Zitrone|36|1.1|6.5|0.3|2.8|2.5|60|Stück
Limette|38|0.7|7.7|0.2|2.8|1.7|50|Stück
Pomelo|38|0.8|8.6|0|1|7.8|200|Portion
Kiwi|61|1.1|11.7|0.5|3|9|75|Stück
Goldkiwi|63|1|14.4|0.3|1.4|12.3|80|Stück
Erdbeeren|32|0.7|5.7|0.3|2|4.9|150|Portion
Himbeeren|52|1.2|5.4|0.7|6.5|4.4|125|Portion
Brombeeren|43|1.4|4.3|0.5|5.3|4.3|125|Portion
Heidelbeeren|57|0.7|12.1|0.3|2.4|10|125|Portion
Johannisbeeren rot|56|1.4|9.5|0.2|4.3|7.4|100|Portion
Johannisbeeren schwarz|63|1.4|12|0.4|3.4|8|100|Portion
Stachelbeeren|44|0.9|5.9|0.6|4.3|5.9|100|Portion
Preiselbeeren frisch|46|0.4|9.2|0.1|3.6|4.3|50|Portion
Trauben|69|0.7|17.2|0.2|0.9|15.5|125|Portion
Kirschen süß|63|1.1|13.9|0.2|2.1|12.8|125|Portion
Weichseln|50|1|10.6|0.3|1.6|8.5|125|Portion
Zwetschken|46|0.7|10|0.3|1.4|9.9|40|Stück
Marillen|48|1.4|9.1|0.4|2|9.1|45|Stück
Pfirsich|39|0.9|8|0.3|1.5|8|130|Stück
Nektarine|44|1.1|8.9|0.3|1.7|7.9|130|Stück
Mango|60|0.8|13.4|0.4|1.6|13.4|200|Stück
Papaya|43|0.5|9.1|0.3|1.7|7.8|150|Portion
Ananas|50|0.5|11.7|0.1|1.4|9.9|125|Portion
Wassermelone|30|0.6|7.2|0.2|0.4|6.2|250|Portion
Honigmelone|36|0.5|8.3|0.1|0.8|8.1|200|Portion
Zuckermelone|34|0.8|7.3|0.2|0.9|7.3|200|Portion
Granatapfelkerne|83|1.7|14.7|1.2|4|13.7|80|Portion
Feigen frisch|74|0.8|16.3|0.3|2.9|16.3|50|Stück
Maracuja|97|2.2|13|0.7|10.4|11.2|30|Stück
Litschi|66|0.8|15.2|0.4|1.3|15.2|100|Portion
Kaki|70|0.6|15|0.2|3.6|12.5|170|Stück
Drachenfrucht|57|0.4|12.1|0.1|3.1|9.8|200|Portion
Physalis|53|1.9|9|0.7|3|7|50|Portion
Guave|68|2.6|8.9|1|5.4|8.9|100|Stück
Avocado|160|2|1.8|14.7|6.7|0.7|100|Portion
Rhabarber|21|0.9|2.7|0.2|1.8|1.1|100|Portion
Quitte|57|0.4|13.4|0.1|1.9|6.3|100|Portion
Apfelmus ungesüßt|44|0.2|10.2|0.1|1.1|9.4|150|Portion
Apfelmus gesüßt|72|0.2|16.5|0.1|1.2|15|150|Portion
Kompott Marille|66|0.5|15.3|0.1|1.2|14.5|150|Portion
Beerenmischung tiefgekühlt|46|1|7.8|0.4|4|6.5|125|Portion
Ananas aus der Dose|60|0.4|14.4|0.1|0.8|13.5|125|Portion
Pfirsich aus der Dose|65|0.5|15|0.1|1.3|14|125|Portion
#Trockenfrüchte
Rosinen|299|3.1|75|0.5|3.7|59|30|Portion
Datteln getrocknet|282|2.5|67|0.4|8|63|10|Stück
Medjool-Datteln|277|1.8|68|0.2|6.7|66|20|Stück
Feigen getrocknet|249|3.3|54|0.9|9.8|48|20|Stück
Marillen getrocknet|241|3.4|55.3|0.5|7.3|53|30|Portion
Pflaumen getrocknet|240|2.2|56.8|0.4|7.1|38|30|Portion
Cranberrys getrocknet gesüßt|325|0.2|77|1.1|5.3|73|25|Portion
Mango getrocknet|319|2.5|76|1.2|2.4|66|30|Portion
Apfelringe getrocknet|243|0.9|57|0.3|8.7|57|25|Portion
Bananenchips|519|2.3|50.7|33.6|7.7|35|30|Portion
Gojibeeren|349|14.3|64|0.4|13|46|15|Portion
#Gemüse
Tomate|18|0.9|2.7|0.2|1.2|2.6|100|Stück
Cocktailtomaten|21|1|3.2|0.2|1.3|3|100|Portion
Gurke|15|0.7|3.1|0.1|0.5|1.7|150|Portion
Paprika rot|31|1|3.9|0.3|2.1|3.9|150|Stück
Paprika gelb|27|1|5.4|0.2|0.9|4.5|150|Stück
Paprika grün|20|0.9|2.9|0.2|1.7|2.4|150|Stück
Karotte|41|0.9|6.8|0.2|2.8|4.7|80|Stück
Brokkoli|34|2.8|4|0.4|2.6|1.7|200|Portion
Karfiol|25|1.9|3|0.3|2|1.9|200|Portion
Romanesco|30|2.8|3.2|0.4|3|2|200|Portion
Zucchini|17|1.2|2.1|0.3|1|2.1|200|Stück
Melanzani|25|1|2.9|0.2|3|2.9|200|Portion
Spinat frisch|23|2.9|1.4|0.4|2.2|0.4|100|Portion
Blattspinat tiefgekühlt|25|2.9|1.5|0.5|2.5|0.5|150|Portion
Rahmspinat|55|2.6|4|3|2|1.7|200|Portion
Mangold|19|1.8|2.1|0.2|1.6|1.1|150|Portion
Grünkohl|35|2.9|4|0.9|4.1|0.8|150|Portion
Weißkraut|25|1.3|3.3|0.1|2.5|3.2|150|Portion
Rotkraut|31|1.4|5.3|0.2|2.1|3.8|150|Portion
Rotkraut gekocht|60|1.2|10|1.3|2.2|9|150|Portion
Sauerkraut|19|0.9|1.4|0.1|2.9|1.4|150|Portion
Chinakohl|13|1.2|1.2|0.2|1.2|1.2|100|Portion
Pak Choi|13|1.5|1.2|0.2|1|1.2|150|Portion
Kohlsprossen|43|3.4|5.2|0.3|3.8|2.2|150|Portion
Kohlrabi|27|1.7|2.6|0.1|3.6|2.6|150|Stück
Fenchel|31|1.2|4.2|0.2|3.1|3.9|150|Portion
Stangensellerie|14|0.7|1.4|0.2|1.6|1.3|100|Portion
Knollensellerie|42|1.5|7.4|0.3|1.8|1.6|100|Portion
Lauch|61|1.5|12.4|0.3|1.8|3.9|100|Portion
Zwiebel|40|1.1|7.6|0.1|1.7|4.2|80|Stück
Rote Zwiebel|42|1.1|8|0.1|1.7|5|80|Stück
Jungzwiebel|32|1.8|4.7|0.2|2.6|2.3|30|Portion
Knoblauch|149|6.4|31|0.5|2.1|1|3|Zehe
Ingwer|80|1.8|15.8|0.8|2|1.7|10|Portion
Kopfsalat|15|1.4|1.6|0.2|1.3|0.8|80|Portion
Eisbergsalat|14|0.9|1.8|0.1|1.2|1.8|80|Portion
Vogerlsalat|21|2|1.8|0.4|1.8|0.7|50|Portion
Rucola|25|2.6|2.1|0.7|1.6|2|40|Portion
Endiviensalat|17|1.3|0.4|0.2|3.1|0.3|80|Portion
Radicchio|23|1.4|3.6|0.3|0.9|0.6|60|Portion
Babyspinat|23|2.9|1.4|0.4|2.2|0.4|60|Portion
Radieschen|16|0.7|1.8|0.1|1.6|1.8|80|Portion
Rettich|18|0.6|2.5|0.1|1.6|1.9|100|Portion
Rote Rüben|43|1.6|6.8|0.2|2.8|6.8|150|Portion
Rote Rüben gekocht|44|1.7|8|0.2|2|8|150|Portion
Kürbis Hokkaido|63|1.7|12|0.6|2.2|4|200|Portion
Butternusskürbis|45|1|9.7|0.1|2|2.2|200|Portion
Spargel weiß|18|1.9|2|0.1|1.4|1.9|250|Portion
Spargel grün|20|2.2|1.8|0.1|2.1|1.8|250|Portion
Fisolen|31|1.8|4.3|0.2|2.7|3.3|150|Portion
Erbsen grün|74|5.4|8.8|0.4|5.7|5.7|150|Portion
Zuckerschoten|42|2.8|4.9|0.2|2.6|4|100|Portion
Maiskolben|96|3.3|16.7|1.4|2|6.3|200|Stück
Mais aus der Dose|82|2.8|14.6|1.3|2.4|5|100|Portion
Champignons|22|3.1|2.3|0.3|1|2|100|Portion
Steinpilze|42|5.4|1|0.8|6|0.5|100|Portion
Eierschwammerl|32|1.5|3.1|0.5|3.8|1.2|150|Portion
Austernpilze|33|3.3|3.8|0.4|2.3|1.1|100|Portion
Shiitake|34|2.2|4.3|0.5|2.5|2.4|100|Portion
Artischocke|47|3.3|5.1|0.2|5.4|1|120|Stück
Artischockenherzen eingelegt|60|1.8|3|3.5|4|0.8|60|Portion
Pastinake|75|1.2|13.1|0.3|4.9|4.8|150|Portion
Petersilwurzel|55|2.9|8|0.5|4|4|80|Portion
Süßkartoffel|86|1.6|17.1|0.1|3|4.2|200|Portion
Okra|33|1.9|4.3|0.2|3.2|1.5|100|Portion
Sojasprossen|31|3|4.1|0.2|1.8|4.1|80|Portion
Bambussprossen|27|2.6|3|0.3|2.2|3|80|Portion
Essiggurkerl|24|0.6|4.2|0.2|1|3.5|50|Portion
Oliven grün|145|1|0.5|15.3|3.3|0.5|30|Portion
Oliven schwarz|115|0.8|3.1|10.7|3.2|0|30|Portion
Getrocknete Tomaten in Öl|213|5.1|17.5|14.1|5.8|12|30|Portion
Kapern|23|2.4|1.7|0.9|3.2|0.4|10|Portion
Kimchi|21|1.5|2.4|0.5|1.6|1|80|Portion
Suppengemüse|32|1.2|5|0.2|2.6|3.5|100|Portion
Gemüsemischung tiefgekühlt|42|2.3|6.2|0.4|3|3|200|Portion
Wok-Gemüse tiefgekühlt|35|1.8|5|0.4|2.5|3|250|Portion
Petersilie|36|3|3|0.8|3.3|0.9|5|Portion
Schnittlauch|30|3.3|1.9|0.7|2.5|1.9|5|Portion
Kren frisch|63|2.8|10|0.7|7|6|10|Portion
Chili|40|1.9|7.3|0.4|1.5|5.3|10|Stück
#Kartoffeln
Erdäpfel gekocht|77|2|15.9|0.1|2|0.8|200|Portion
Erdäpfel roh|77|2|15.4|0.1|2.1|0.8|200|Portion
Petersilerdäpfel|95|1.9|16|2.5|1.9|0.9|200|Portion
Braterdäpfel|139|2.4|18|6.2|2|1|200|Portion
Rösterdäpfel|150|2.3|19|7|2|1|200|Portion
Erdäpfelpüree|95|2|14|3.4|1.4|1.4|200|Portion
Pommes frites|291|3.4|35.6|14.7|3.8|0.3|150|Portion
Pommes aus dem Ofen|168|2.6|26|5.5|2.7|0.5|150|Portion
Süßkartoffelpommes|195|2|27|8.5|3.5|7|150|Portion
Wedges|160|2.7|23|6|2.5|0.8|200|Portion
Kroketten|210|3.5|26|10|2.2|1|150|Portion
Erdäpfelpuffer|215|3|24|12|2|0.8|150|Portion
Erdäpfelsalat mit Marinade|98|1.7|14|3.7|1.7|1.8|200|Portion
Erdäpfelsalat mit Mayonnaise|150|1.8|14|9.5|1.6|2|200|Portion
Erdäpfelgratin|135|3.8|12|8|1.3|1.5|250|Portion
Ofenkartoffel|93|2.5|19|0.1|2.2|1.2|250|Stück
Gnocchi|155|4|32|0.6|1.8|0.7|200|Portion
Gnocchi gebraten|185|4|32|4.2|1.8|0.7|200|Portion
#Getreide & Beilagen
Reis gekocht|130|2.7|28.2|0.3|0.4|0.1|180|Portion
Basmatireis gekocht|130|2.9|28|0.3|0.4|0.1|180|Portion
Jasminreis gekocht|129|2.6|28|0.3|0.4|0.1|180|Portion
Vollkornreis gekocht|123|2.7|24|1|1.6|0.2|180|Portion
Reis roh|360|6.7|79|0.6|1.3|0.1|70|Portion
Basmatireis roh|354|8.5|77|0.9|1|0.2|70|Portion
Vollkornreis roh|362|7.5|72.5|2.7|3.5|0.7|70|Portion
Wildreis gekocht|101|4|19.5|0.3|1.8|0.7|180|Portion
Risotto|135|3.2|21|4|0.6|0.7|300|Portion
Milchreis gekocht|112|3.4|18|2.8|0.2|9|250|Portion
Gebratener Reis mit Ei|165|4.8|24|5.4|1|1|300|Portion
Sushireis gekocht|145|2.4|33|0.2|0.3|3|180|Portion
Nudeln gekocht|158|5.8|29.1|0.9|1.8|0.6|200|Portion
Nudeln roh|359|12.5|72|1.5|3.2|2.7|100|Portion
Vollkornnudeln gekocht|149|5.9|27|1.7|3.9|0.8|200|Portion
Vollkornnudeln roh|348|14|62|2.5|9|2.7|100|Portion
Eiernudeln gekocht|138|4.5|24|2.1|1.2|0.4|200|Portion
Dinkelnudeln gekocht|150|5.8|28|1|2.3|0.8|200|Portion
Reisnudeln gekocht|108|1.8|24|0.2|1|0|200|Portion
Glasnudeln gekocht|84|0.1|20|0.1|0.8|0|180|Portion
Mie-Nudeln gekocht|138|4.5|25|2|1.2|0.5|200|Portion
Linsennudeln gekocht|140|10.5|20|0.9|4|1|200|Portion
Kichererbsennudeln gekocht|155|9.5|22|2.2|4.5|1.2|200|Portion
Tortellini mit Käse gekocht|205|8.5|29|6|2|2|250|Portion
Tortellini mit Fleisch gekocht|200|8.8|29|5.2|2|2|250|Portion
Ravioli mit Spinat|185|7.5|26|5.4|2.2|1.8|250|Portion
Spätzle gekocht|150|5.6|25.5|2.6|1.3|0.6|200|Portion
Nockerl|165|5.6|26|4|1.3|0.8|200|Portion
Schupfnudeln|170|4.1|31|2.8|2|1|200|Portion
Semmelknödel|180|6.5|26|5.2|1.8|2.2|100|Stück
Erdäpfelknödel|115|2.4|24|0.7|1.8|0.8|100|Stück
Serviettenknödel|190|6.8|27|5.8|1.8|2.5|100|Portion
Speckknödel|205|7.5|22|9.3|1.6|1.5|100|Stück
Spinatknödel|175|7.5|20|7|2.2|1.6|100|Stück
Kaspressknödel|235|10|21|12|1.7|2|100|Stück
Couscous gekocht|112|3.8|21.8|0.2|1.4|0.1|180|Portion
Couscous roh|360|12.8|72.4|0.6|5|0|60|Portion
Bulgur gekocht|83|3.1|14.1|0.2|4.5|0.1|180|Portion
Bulgur roh|342|12.3|63.5|1.3|12.5|0.4|60|Portion
Quinoa gekocht|120|4.4|18.5|1.9|2.8|0.9|180|Portion
Quinoa roh|368|14.1|57.2|6.1|7|2.8|60|Portion
Hirse gekocht|119|3.5|22.4|1|1.3|0.1|180|Portion
Hirse roh|368|11|69|4.2|4|1|60|Portion
Buchweizen gekocht|92|3.4|17.2|0.6|2.7|0.9|180|Portion
Amaranth gekocht|102|3.8|16.6|1.6|2.1|0.5|180|Portion
Polenta gekocht|70|1.7|15|0.4|0.8|0.2|250|Portion
Polenta roh|350|7.9|74|1.3|3.5|0.6|60|Portion
Rollgerste gekocht|123|2.3|24.4|0.4|3.8|0.3|180|Portion
Grünkern gekocht|125|4|23.5|1|3|0.3|180|Portion
Ebly gekocht|130|4.5|25.5|0.7|2|0.4|180|Portion
Mehl Weizen glatt|348|10|73.5|1|2.7|0.7|100|Portion
Weizenvollkornmehl|333|12.5|60.5|2|10.5|0.7|100|Portion
Dinkelmehl|350|12.5|69.5|1.6|3.7|0.8|100|Portion
Roggenmehl|330|7.5|68|1.3|8|1|100|Portion
Mandelmehl entölt|345|50|8|10.5|16|6|30|Portion
Kokosmehl|360|18|22|12|39|20|20|Portion
Maisstärke|351|0.3|87|0.1|0.5|0|10|Portion
Semmelbrösel|358|11|72|2|4.2|4|20|Portion
Grieß Weizen|343|10.5|71|0.9|3.5|0.6|50|Portion
Haferkleie|350|17|48|8|16|1.5|20|Portion
Weizenkleie|265|16|18|4.7|45|2.5|10|Portion
Weizenkeime|345|27|31|10|18|13|15|Portion
#Frühstück
Haferflocken|368|13.5|58.7|7|10|0.7|60|Portion
Schmelzflocken|370|13.5|59|7|9.8|0.8|60|Portion
Haferbrei mit Milch|105|4.2|14|3.3|1.4|4.5|300|Portion
Haferbrei mit Wasser|68|2.4|11.4|1.3|1.7|0.3|300|Portion
Overnight Oats mit Joghurt|125|5.5|17|3.4|2.3|6|300|Portion
Porridge mit Banane|105|3.5|17|2.2|2|6|350|Portion
Müsli ungesüßt|360|11|58|7|9|12|60|Portion
Früchtemüsli|350|9|62|6|8.5|24|60|Portion
Schokomüsli|415|8.5|62|13|7.5|22|60|Portion
Knuspermüsli|440|8.5|64|15.5|7|22|60|Portion
Protein-Müsli|380|28|38|10|11|8|60|Portion
Granola|455|10|59|19|7|20|50|Portion
Cornflakes|378|7.5|84|0.9|3|8|40|Portion
Zuckerflakes|376|4.5|87|0.6|2|37|40|Portion
Schoko-Reispops|383|6|85|2|2.5|30|40|Portion
Schoko-Getreidebällchen|381|8.5|74|4|8|25|40|Portion
Zimt-Cerealien|415|5|74|10|4.5|29|40|Portion
Vollkorn-Weizenkissen|362|11.5|69|2.2|11|0.7|40|Portion
Weizenflakes Vollkorn|357|10|73|1.6|9|15|40|Portion
Dinkelpops|375|13|73|2.5|7|1|30|Portion
Puffreis|385|7|85|1.3|2|0.3|25|Portion
Birchermüsli mit Joghurt|130|4.3|20|3.4|2.2|11|250|Portion
Pancakes|227|6.4|28|9.7|1|6|40|Stück
Protein-Pancakes|185|17|18|4.8|1.8|4|50|Stück
Waffel|305|7|37|14.3|1.4|12|60|Stück
Palatschinken natur|195|7|24.5|7.5|0.9|4|80|Stück
Palatschinken mit Marmelade|225|5.7|34|7|1|16|110|Stück
French Toast|229|7.7|25|10.8|1.2|5|80|Stück
Açaí-Bowl|130|2.5|18|5.2|3.2|11|300|Portion
Smoothie-Bowl|95|2.6|16|2|2.4|11|300|Portion
Chia-Pudding mit Milch|125|4.8|8.5|7|5.2|4.5|200|Portion
#Brot & Gebäck
Semmel|275|9|55|1.7|3|2.5|60|Stück
Kaisersemmel|275|9|55|1.7|3|2.5|60|Stück
Handsemmel|270|9|54|1.4|3|2|60|Stück
Vollkornsemmel|245|9.5|41.5|2.5|7.5|2.5|70|Stück
Kornspitz|270|10|45|4|6|2.5|70|Stück
Mohnweckerl|290|10|49|5|4.5|3|70|Stück
Mohnflesserl|295|10|50|5|4|3|70|Stück
Salzstangerl|300|9|54|4.6|3|2.5|60|Stück
Kürbiskernweckerl|305|13|43|7.5|6.5|2.5|80|Stück
Laugenstangerl|285|9|55|2.7|3|2|80|Stück
Laugenbrezel|280|8.5|54|2.8|3|2|85|Stück
Baguette|270|9|55|1.3|3|2.5|60|Portion
Ciabatta|265|8.8|50|3|3|2|80|Portion
Fladenbrot|260|8.5|52|1.5|3|2|100|Portion
Pitabrot|275|9.1|55|1.2|2.2|1.3|70|Stück
Naan|290|8.8|48|6.5|2.2|3.5|90|Stück
Focaccia|280|8|45|7.5|2.5|2|80|Portion
Mischbrot|225|6.5|45|1.1|5|2|50|Scheibe
Schwarzbrot|215|6|42|1.1|7|2|50|Scheibe
Bauernbrot|225|6.8|45|1|5.2|2|50|Scheibe
Roggenbrot|215|6|43|1.1|6.5|2.5|50|Scheibe
Sauerteigbrot|235|8|46.5|1.2|3.8|2|50|Scheibe
Vollkornbrot|210|7|38.5|1.4|8|2.5|50|Scheibe
Dinkelvollkornbrot|225|9|38|2.4|7.5|2|50|Scheibe
Kürbiskernbrot|265|10|38|6.8|7|2|50|Scheibe
Walnussbrot|275|8.8|39|8|6|2|50|Scheibe
Nussbrot|270|9|38|7.5|6.5|2.5|50|Scheibe
Proteinbrot|260|22|10|12.5|13|1.5|50|Scheibe
Pumpernickel|190|5.5|36|1|9|4|40|Scheibe
Weißbrot|260|8.5|51|1.8|2.8|3|30|Scheibe
Toastbrot|265|8|48.5|3.3|3|4|25|Scheibe
Vollkorntoast|245|9|41|3.7|6.5|4|25|Scheibe
Buttertoast|275|8|48.5|4.8|3|4.5|25|Scheibe
Sandwichtoast|260|8|48|3|3.2|4|37|Scheibe
Dinkeltoast|262|9.5|45|4|4|3.5|25|Scheibe
Knäckebrot Roggen|335|9.5|65|1.7|15|1.5|10|Scheibe
Knäckebrot mit Sesam|385|11|57|10.5|12|2|10|Scheibe
Zwieback|405|11|73|6.5|4|11|10|Stück
Reiswaffel|385|8|81|2.7|3.3|0.7|8|Stück
Reiswaffel mit Schokolade|480|6.5|63|22|3|25|17|Stück
Maiswaffel|378|8|80|1.7|3.5|0.8|7|Stück
Dinkelwaffel|370|13|70|2.6|7|1.5|7|Stück
Tortilla-Wrap Weizen|305|8|51|7.3|3|3|60|Stück
Tortilla-Wrap Vollkorn|290|9|44|7.2|7|2.5|60|Stück
Tortilla Mais|218|5.7|41|2.9|6.3|0.9|25|Stück
Protein-Wrap|255|18|24|8.5|13|2|40|Stück
Bagel|265|10.5|51|1.7|2.5|5.5|90|Stück
Vollkornbagel|250|11|45|2|6.5|5|90|Stück
Burgerbrötchen|275|8.8|48|4.6|2.6|6.5|55|Stück
Brioche-Bun|320|9|49|9.5|2.2|9.5|60|Stück
Hotdog-Brötchen|270|8.5|49|4|2.5|6|55|Stück
Croissant|406|8.2|45.8|21|2.6|11.3|60|Stück
Buttercroissant|420|8|44|23|2.4|7|60|Stück
Schokocroissant|430|7.5|46|23.5|2.7|15|75|Stück
Briochekipferl|330|8.5|52|9.5|2|14|60|Stück
Milchbrot|300|8.5|51|6.8|2.3|11|50|Scheibe
Nusskipferl|400|7.5|47|19.5|2.5|19|80|Stück
Topfengolatsche|330|8|37|16.5|1.2|14|100|Stück
Marmeladegolatsche|350|5.5|47|15.5|1.6|20|90|Stück
Schaumrolle|435|5|48|24.5|1|30|60|Stück
Zimtschnecke|365|6.3|52|14.5|2|24|90|Stück
Grissini|410|12|69|9.2|4|3|20|Portion
Kräuterbaguette|335|7.5|40|15.5|2.5|2|90|Portion
Bruschetta|185|5|24|7.4|2.2|2.5|60|Stück
#Milch & Joghurt
Vollmilch 3,5 %|65|3.4|4.8|3.6|0|4.8|250|Glas
Milch 1,5 %|47|3.5|4.9|1.5|0|4.9|250|Glas
Magermilch|35|3.5|5|0.1|0|5|250|Glas
Laktosefreie Milch 1,5 %|47|3.5|4.9|1.5|0|4.9|250|Glas
Proteinmilch|57|6|4.9|1.5|0|4.9|250|Glas
Buttermilch|37|3.4|4|0.8|0|4|250|Glas
Kefir|60|3.3|4|3.3|0|4|250|Glas
Sauermilch|62|3.3|4|3.6|0|4|250|Glas
Ayran|37|1.8|2.7|2|0|2.7|250|Glas
Molke|25|0.8|4.8|0.2|0|4.8|250|Glas
Kakao mit Milch|83|3.4|11|2.8|0.5|10.5|250|Glas
Kakao light|50|3.5|6|1.2|0.5|5.5|250|Glas
Naturjoghurt 3,6 %|66|3.9|4.6|3.6|0|4.6|180|Becher
Naturjoghurt 1 %|46|4.3|5.4|1|0|5.4|180|Becher
Magerjoghurt 0,1 %|39|4.5|5.2|0.1|0|5.2|180|Becher
Griechisches Joghurt 10 %|125|5.8|3.8|9.8|0|3.8|150|Portion
Griechisches Joghurt 2 %|73|9|4|2|0|4|150|Portion
Griechisches Joghurt 0 %|57|10|4|0.2|0|4|150|Portion
Skyr natur|63|11|4|0.2|0|4|150|Portion
Skyr Vanille|72|9.5|8|0.2|0|7.8|150|Portion
Skyr Erdbeere|70|9|8.2|0.2|0.2|8|150|Portion
Skyr Heidelbeere|71|9|8.4|0.2|0.2|8|150|Portion
Fruchtjoghurt|90|3.5|13|2.7|0.2|12.5|180|Becher
Fruchtjoghurt fettarm|72|3.7|12|0.9|0.2|11.5|180|Becher
Vanillejoghurt|95|3.4|13.5|3|0|13|180|Becher
Protein-Joghurt|63|10|5|0.2|0|4|200|Becher
Protein-Pudding|78|10|6.5|1.4|0.3|5|200|Becher
Grießpudding|118|3.8|17.5|3.6|0.2|12.5|150|Becher
Schokopudding|125|3.2|18.5|4.2|0.7|14.5|150|Becher
Vanillepudding|105|2.9|16.5|3|0|12.5|150|Becher
Milchreis Becher|118|3.5|18.5|3.2|0.2|11|200|Becher
Topfen mager|68|12.5|4|0.2|0|4|125|Portion
Topfen 20 %|103|11.5|3.3|4.8|0|3.3|125|Portion
Topfen 40 %|143|10.5|3|9.9|0|3|125|Portion
Topfencreme Vanille|120|7.5|14.5|3.5|0|14|150|Becher
Hüttenkäse|98|12.3|2.9|4.1|0|2.9|200|Becher
Hüttenkäse light|70|12.5|3|0.8|0|3|200|Becher
Sauerrahm 15 %|160|3|3.7|15|0|3.7|30|Portion
Crème fraîche|292|2.4|2.6|30|0|2.6|30|Portion
Schlagobers 36 %|340|2.2|3.2|36|0|3.2|30|Portion
Kochcreme 15 %|163|2.9|4.2|15|0|4|50|Portion
Kaffeeobers 10 %|120|3|4|10|0|4|10|Portion
Kondensmilch gezuckert|325|8|55|8|0|55|20|Portion
Mascarpone|400|4.5|4|40.5|0|4|30|Portion
Speiseeis Vanille|205|3.5|23.5|11|0.3|21|60|Kugel
Speiseeis Schokolade|215|3.8|28|11|1.2|25|60|Kugel
Speiseeis Erdbeere|190|3|27|8|0.5|23|60|Kugel
Sorbet|130|0.4|31|0.2|0.6|28|60|Kugel
Protein-Eis|140|9.5|16|3.8|4|7|100|Portion
Frozen Joghurt|130|3.8|23|2.6|0.2|21|120|Portion
#Käse
Gouda|356|25|0.1|29|0|0.1|25|Scheibe
Edamer|327|25|0.1|25.5|0|0.1|25|Scheibe
Emmentaler|382|28.5|0.1|30|0|0.1|25|Scheibe
Bergkäse|400|28|0.1|32|0|0.1|30|Portion
Tilsiter|355|25|0.1|28|0|0.1|25|Scheibe
Cheddar|403|24.5|1.3|33|0|0.5|25|Scheibe
Butterkäse|345|21|0.1|29|0|0.1|25|Scheibe
Käse light 30 %|265|28|0.1|17|0|0.1|25|Scheibe
Mozzarella|250|18|1|19.5|0|1|125|Kugel
Mozzarella light|165|20|1.2|9|0|1.2|125|Kugel
Büffelmozzarella|275|14|0.8|24|0|0.8|125|Kugel
Burrata|265|13|1.5|23|0|1.5|100|Portion
Feta|270|15|1|23|0|1|50|Portion
Hirtenkäse|245|16|1|19.5|0|1|50|Portion
Feta light|175|19|1.2|10.5|0|1|50|Portion
Halloumi|320|22|2|25|0|2|80|Portion
Grillkäse|315|21|2|25|0|1.5|80|Portion
Parmesan|392|33|0|29|0|0|15|Portion
Grana Padano|398|33|0|29|0|0|15|Portion
Camembert 45 %|290|21|0.3|22.5|0|0.3|40|Portion
Brie|334|20.8|0.5|27.7|0|0.5|40|Portion
Gorgonzola|355|19|0.5|30.5|0|0.5|30|Portion
Blauschimmelkäse|353|21.4|2.3|28.7|0|0.5|30|Portion
Ziegenkäse weich|290|18.5|1|23.5|0|1|40|Portion
Schafkäse hart|390|25|0.5|32|0|0.5|30|Portion
Raclettekäse|350|23|0.5|28.5|0|0.5|100|Portion
Frischkäse Doppelrahm|255|5.5|3.5|24.5|0|3.5|25|Portion
Frischkäse light|120|10|5|6.3|0|4.5|25|Portion
Körniger Frischkäse|98|12.3|2.9|4.1|0|2.9|100|Portion
Ricotta|155|9.5|3.5|11.5|0|3.5|50|Portion
Schmelzkäse|270|12|6|22|0|6|20|Scheibe
Schmelzkäse light|165|16|7|8|0|6.5|20|Scheibe
Topfenkäse Liptauer|190|8.5|3.5|15.7|0.5|3|30|Portion
Quargel|128|29|0.5|0.7|0|0.5|50|Portion
#Eier
Ei gekocht|155|12.6|1.1|10.6|0|1.1|55|Stück
Ei roh|143|12.6|0.7|9.5|0|0.4|55|Stück
Spiegelei|196|13.6|0.8|14.8|0|0.4|55|Stück
Rührei|155|10.5|1.6|11.5|0|1.4|120|Portion
Eiklar|50|10.9|0.7|0.2|0|0.7|33|Stück
Eidotter|322|15.9|3.6|26.5|0|0.6|18|Stück
Omelett natur|154|10.6|0.6|11.7|0|0.3|120|Portion
Omelett mit Käse|205|13.5|1|16.2|0|0.6|150|Portion
Ham and Eggs|185|14|1|13.8|0|0.6|180|Portion
Eiaufstrich|225|8.5|2.5|20|0.1|1.5|30|Portion
#Geflügel
Hühnerbrust roh|110|23.5|0|1.5|0|0|150|Portion
Hühnerbrust gebraten|165|31|0|3.6|0|0|130|Portion
Hühnerkeule ohne Haut|172|26|0|7.5|0|0|120|Portion
Hühnerkeule mit Haut|220|25|0|13|0|0|150|Portion
Hühnerflügel gebraten|290|27|0|19.5|0|0|100|Portion
Grillhendl mit Haut|230|26|0|14|0|0|250|Portion
Hühnerfaschiertes|145|20|0|7.3|0|0|150|Portion
Hühnerstreifen gebraten|158|29|0.5|4.3|0|0.2|130|Portion
Chicken Nuggets|265|14.5|18|15|1.2|0.7|120|Portion
Backhendl|255|21|11|14.2|0.6|0.6|250|Portion
Chicken Wings mariniert|245|21|4|16|0.2|3|150|Portion
Putenbrust roh|107|24|0|1|0|0|150|Portion
Putenbrust gebraten|150|30|0|3.2|0|0|130|Portion
Putenfaschiertes|140|20|0|6.5|0|0|150|Portion
Putenschnitzel natur|135|27|0.5|2.8|0|0|150|Portion
Entenbrust mit Haut|240|20|0|18|0|0|180|Portion
Gansl gebraten|300|25|0|22.2|0|0|200|Portion
#Rind & Kalb
Rindersteak mager|155|27|0|5|0|0|200|Portion
Rinderfilet|150|22|0|7|0|0|180|Portion
Rib-Eye-Steak|250|20.5|0|18.7|0|0|250|Portion
Rindsschnitzel roh|115|22|0|2.9|0|0|150|Portion
Rinderfaschiertes|230|18.5|0|17.3|0|0|150|Portion
Rinderfaschiertes mager 5 %|132|21.5|0|5|0|0|150|Portion
Tafelspitz gekocht|185|28|0|8|0|0|180|Portion
Rindfleisch gekocht|200|27|0|10|0|0|150|Portion
Rindsgulasch|130|12|5|6.8|1|2|350|Portion
Roastbeef|135|23|0.3|4.6|0|0.2|100|Portion
Kalbsschnitzel natur|125|23|0|3.6|0|0|150|Portion
Beef Jerky|290|48|14|4.5|0.5|12|25|Portion
Beef Tatar|140|19|2|6.2|0.4|1.5|120|Portion
Kalbsleber|130|19.5|4|4|0|0|130|Portion
#Schwein & Wild
Schweinsschnitzel roh|106|22|0|1.9|0|0|150|Portion
Schweinsfilet|110|22|0|2.3|0|0|150|Portion
Schweinskotelett|155|21|0|7.8|0|0|180|Portion
Schweinsbraten|230|24|0.5|14.5|0|0.2|180|Portion
Schweinsbauch|300|16.5|0|26|0|0|120|Portion
Faschiertes gemischt|240|18|0|18.7|0|0|150|Portion
Pulled Pork|190|20|7|9|0.2|6|150|Portion
Spareribs|270|19|4|19.8|0.1|3.5|250|Portion
Lammfleisch|205|20|0|14|0|0|150|Portion
Lammkotelett|235|19|0|17.6|0|0|150|Portion
Hirschfleisch|112|22|0|2.7|0|0|150|Portion
Rehrücken|108|22|0|2.2|0|0|150|Portion
Kaninchen|136|21|0|5.7|0|0|150|Portion
#Wurst & Schinken
Beinschinken|115|20|1|3.4|0|1|20|Scheibe
Toastschinken|108|18.5|1.2|3.2|0|1|20|Scheibe
Putenschinken|100|20|1.2|1.6|0|1|20|Scheibe
Hühnerschinken|98|20|1|1.5|0|1|20|Scheibe
Farmerschinken|110|20|1|2.8|0|1|20|Scheibe
Prosciutto|245|27.5|0.3|15|0|0.2|15|Scheibe
Speck|350|18|0.8|30.5|0|0.5|20|Portion
Bacon gebraten|460|33|1.3|36|0|0|10|Scheibe
Schinkenspeck|210|24|0.8|12.2|0|0.5|20|Portion
Extrawurst|255|12|1|22.5|0|0.8|20|Scheibe
Putenextrawurst|185|14|1.5|13.5|0|1|20|Scheibe
Krakauer Wurst|180|18|1|11.5|0|0.8|20|Scheibe
Salami|385|22|1|32.5|0|0.8|10|Scheibe
Putensalami|250|22|1.5|17.2|0|1|10|Scheibe
Kantwurst|400|24|1|33.5|0|0.8|10|Scheibe
Landjäger|440|24|1.5|37.5|0|1|50|Stück
Kabanossi|400|22|1.5|34|0|1|25|Stück
Leberkäse|290|12.5|1.5|26|0|1|120|Portion
Putenleberkäse|205|13.5|2.5|15.6|0|1|120|Portion
Frankfurter|275|12.5|1|24.5|0|0.8|50|Stück
Putenfrankfurter|205|13|1.5|16.2|0|1|50|Stück
Debreziner|300|13.5|1.5|26.5|0|1|60|Stück
Käsekrainer|310|14|1.5|27.5|0|1|120|Stück
Bratwurst|290|13.5|1|25.8|0|0.6|110|Stück
Hühnerbratwurst|190|16|1.5|13.3|0|0.8|100|Stück
Berner Würstel|320|14|1|29|0|0.8|100|Stück
Weißwurst|280|12|1|25.3|0|0.5|60|Stück
Blutwurst|330|13|6|28.3|0.3|0.6|120|Portion
Leberaufstrich|310|13|3|27.4|0.3|1.5|25|Portion
Streichwurst|360|12|1|34|0|0.5|25|Portion
#Fisch & Meeresfrüchte
Lachsfilet roh|205|20|0|13.8|0|0|150|Portion
Lachs gebraten|225|24|0|14.3|0|0|140|Portion
Räucherlachs|180|22.5|0.5|9.8|0|0.5|50|Portion
Wildlachs|142|21|0|6.4|0|0|140|Portion
Forelle|120|20.5|0|4.2|0|0|180|Portion
Räucherforelle|128|22|0.3|4.3|0|0.3|100|Portion
Zander|84|19.2|0|0.7|0|0|180|Portion
Karpfen|127|17.8|0|5.6|0|0|180|Portion
Saibling|115|20|0|3.8|0|0|180|Portion
Kabeljau|80|18|0|0.7|0|0|180|Portion
Seelachs|82|18.3|0|0.9|0|0|180|Portion
Scholle|87|17.5|0|1.9|0|0|180|Portion
Dorade|125|19.5|0|5.2|0|0|180|Portion
Wolfsbarsch|105|19|0|3.2|0|0|180|Portion
Heilbutt|110|20.5|0|3|0|0|180|Portion
Pangasius|82|15.5|0|2.2|0|0|180|Portion
Thunfisch frisch|125|24|0|3.2|0|0|150|Portion
Thunfisch im eigenen Saft|110|25|0|1|0|0|130|Dose
Thunfisch in Öl abgetropft|195|27|0|9.5|0|0|130|Dose
Makrele geräuchert|280|20|0|22|0|0|100|Portion
Sardinen in Öl|210|24|0|12.5|0|0|85|Dose
Hering|195|17.5|0|13.8|0|0|120|Portion
Bismarckhering|185|15.5|3.5|12|0|3|80|Portion
Matjes|230|16|0|18.5|0|0|80|Portion
Sardellen|190|27|0|9|0|0|10|Portion
Fischstäbchen|195|12.5|18|8|1.2|0.8|150|Portion
Backfisch|215|12.5|18|10.2|1|0.8|180|Portion
Garnelen|90|20|0.5|0.9|0|0|120|Portion
Miesmuscheln|80|11|3.5|2.2|0|0|150|Portion
Tintenfisch|85|16|2.5|1.2|0|0|150|Portion
Calamari frittiert|215|13.5|14|11.6|0.7|0.6|150|Portion
Surimi|100|8|15|0.8|0.1|6|50|Portion
Lachs-Sushi Nigiri|165|8|24|3.8|0.4|3|35|Stück
Maki mit Gurke|125|2.6|27|0.4|0.8|3.5|18|Stück
Maki mit Lachs|150|5.5|26|2.4|0.6|3.5|20|Stück
California Roll|155|5|24|4|1|4|30|Stück
Lachsaufstrich|210|9|3.5|17.8|0.2|2.5|30|Portion
#Hülsenfrüchte & Soja
Linsen gekocht|116|9|16.2|0.4|7.9|1.8|180|Portion
Rote Linsen gekocht|112|8.8|17|0.5|3.9|1.6|180|Portion
Rote Linsen roh|335|25|50|1.8|12|2|60|Portion
Linsen roh|325|24.5|49.5|1.4|15|2|60|Portion
Berglinsen gekocht|118|9.2|16|0.7|7.5|1.6|180|Portion
Kichererbsen gekocht|135|7.8|18|2.4|6.5|2.5|150|Portion
Kidneybohnen gekocht|110|8.2|14.5|0.5|7|1|150|Portion
Weiße Bohnen gekocht|105|7.5|14.5|0.5|6.5|0.6|150|Portion
Schwarze Bohnen gekocht|120|8.5|15.5|0.5|8|0.4|150|Portion
Käferbohnen gekocht|118|8.6|16|0.5|7.5|1|150|Portion
Käferbohnensalat mit Kernöl|170|7|13|9|6|1.5|200|Portion
Baked Beans|85|4.7|13|0.5|4|5|200|Portion
Edamame|122|11.5|7.5|5.2|5|2.2|100|Portion
Sojabohnen gekocht|155|15.5|5|7.5|6|3|100|Portion
Tofu natur|135|14.5|1.5|7.8|1|0.6|150|Portion
Räuchertofu|175|18.5|1.5|10.5|1|0.7|125|Portion
Seidentofu|55|5.2|1.8|2.8|0.3|1|150|Portion
Tempeh|180|19|4|9.2|5|0.5|120|Portion
Seitan|145|26|5|1.8|1|0.5|120|Portion
Sojagranulat trocken|335|50|18|3|16|8|40|Portion
Veganes Faschiertes|175|17|6|8.5|5|1|125|Portion
Vegane Bratwurst|225|14|7|15|4|1|90|Stück
Veganes Schnitzel|210|14.5|17|9|4|1.5|100|Stück
Veganer Burgerpatty|230|17|6|15|4|0.8|115|Stück
Falafel|255|9.5|22|13|7|2.5|25|Stück
Hummus|245|7.5|12|17.5|6|0.8|50|Portion
Linsensalat|135|6.5|14|4.9|5|2.5|200|Portion
#Pflanzliche Milch & Alternativen
Haferdrink|46|0.8|7|1.5|0.8|4|250|Glas
Haferdrink Barista|60|1|7.2|3|0.8|3.7|250|Glas
Mandeldrink ungesüßt|14|0.5|0.2|1.1|0.3|0|250|Glas
Mandeldrink gesüßt|24|0.5|2.9|1.1|0.3|2.8|250|Glas
Sojadrink ungesüßt|33|3.3|0.4|1.9|0.6|0.2|250|Glas
Sojadrink gesüßt|42|3.1|2.6|1.8|0.5|2.4|250|Glas
Kokosdrink|20|0.1|2.7|0.9|0|1.9|250|Glas
Reisdrink|49|0.1|10.2|0.9|0.1|5|250|Glas
Erbsendrink|38|3|1.6|2.1|0.2|0.2|250|Glas
Sojajoghurt natur|48|4|1.5|2.4|0.9|1.3|150|Portion
Sojajoghurt Frucht|75|3.6|9.5|2.2|1|9|150|Portion
Kokosjoghurt|125|1.2|6|10.5|0.5|3|125|Portion
Veganer Käse Scheiben|285|0.5|21|22|2|0|20|Scheibe
Kokosmilch|185|1.8|2.8|18.5|0.5|2|100|Portion
Kokosmilch light|65|0.7|1.8|6|0.2|1.5|100|Portion
Hafercreme zum Kochen|140|1|6|12.3|0.8|3|50|Portion
Sojacreme zum Kochen|165|2.5|2|16|0.8|0.8|50|Portion
#Nüsse & Samen
Mandeln|605|21|6|52|12.5|4.5|30|Portion
Walnüsse|680|15|7|65|6.5|2.6|30|Portion
Haselnüsse|655|14|7|61|9|4|30|Portion
Cashews|580|18|27|44|4|6|30|Portion
Pistazien|585|20|18|46|10|7.5|30|Portion
Erdnüsse geröstet|610|26|11|50|8|5|30|Portion
Erdnüsse gesalzen|610|25|12|50|8|5|30|Portion
Pekannüsse|715|9|4.5|72|9.5|4|30|Portion
Macadamianüsse|735|8|5|76|8.5|4.5|30|Portion
Paranüsse|680|14.5|4|67|7.5|2.3|15|Portion
Pinienkerne|680|14|9.5|66|3.7|3.6|15|Portion
Studentenfutter|485|13|37|30|6.5|32|40|Portion
Nussmischung|620|18|11|54|8|5|30|Portion
Sonnenblumenkerne|595|21|12|49.5|8.6|2.6|20|Portion
Kürbiskerne|575|30|6|46.5|6.5|1.4|20|Portion
Sesam|590|18|9.5|50|11.8|0.3|10|Portion
Chiasamen|440|17|5|31|34|0.8|15|Portion
Leinsamen|495|18.3|3|37|27|1.5|15|Portion
Hanfsamen geschält|565|31.5|5|46.5|4|1.5|15|Portion
Mohn|530|18|5|42|20|3|10|Portion
Kokosraspeln|660|6|7|62.5|16|7|10|Portion
Kokoswürfel frisch|360|3.5|6|33.5|9|6|50|Portion
Maroni geröstet|205|3.2|42|2.2|5|10.5|100|Portion
Flohsamenschalen|200|2.5|1.5|0.6|85|0|5|Portion
#Aufstriche & Süßungsmittel
Erdnussbutter|610|25|14|50|6.5|7|20|Portion
Mandelmus|630|21|8|55|10|4.5|15|Portion
Cashewmus|600|17|28|46|3.5|6|15|Portion
Tahini|620|20|9.5|54.5|9.3|0.5|15|Portion
Nuss-Nougat-Creme|540|6.3|57|31|3.4|56|20|Portion
Protein-Schokoaufstrich|495|21|32|33|4|8|20|Portion
Marmelade|250|0.4|61|0.1|1.2|58|20|Portion
Fruchtaufstrich 75 %|190|0.5|45|0.2|2|42|20|Portion
Powidl|215|1.3|49|0.4|4.5|46|20|Portion
Honig|325|0.4|81|0|0|80|15|Portion
Ahornsirup|265|0|67|0|0|60|15|Portion
Agavendicksaft|305|0.1|76|0|0|74|15|Portion
Zucker|400|0|100|0|0|100|5|Teelöffel
Staubzucker|400|0|99.8|0|0|99.8|10|Portion
Preiselbeermarmelade|180|0.3|43.5|0.2|1.5|42|20|Portion
Gemüseaufstrich vegan|210|3.5|8|17.5|3.5|3|25|Portion
Guacamole|150|1.8|3.5|13.5|5|1|50|Portion
Tzatziki|85|4|4|5.8|0.3|3.5|50|Portion
Kräuteraufstrich|195|6|4|17.2|0.2|3.5|30|Portion
Kürbiskernaufstrich|240|8|4|21.2|1.5|3|30|Portion
#Fette & Öle
Butter|745|0.7|0.6|82|0|0.6|10|Portion
Halbfettbutter|375|4|1|39.5|0|1|10|Portion
Margarine|715|0.2|0.4|79.5|0|0.2|10|Portion
Halbfettmargarine|360|0.3|0.5|39.7|0|0.1|10|Portion
Butterschmalz|890|0.2|0|98.8|0|0|10|Portion
Olivenöl|900|0|0|100|0|0|10|Esslöffel
Rapsöl|900|0|0|100|0|0|10|Esslöffel
Sonnenblumenöl|900|0|0|100|0|0|10|Esslöffel
Kernöl|900|0|0|100|0|0|10|Esslöffel
Leinöl|900|0|0|100|0|0|10|Esslöffel
Kokosöl|895|0|0|99.4|0|0|10|Portion
Sesamöl|900|0|0|100|0|0|5|Teelöffel
Schweineschmalz|895|0.1|0|99.4|0|0|10|Portion
Grammelschmalz|830|6|0.2|89.5|0|0|20|Portion
#Saucen & Dips
Ketchup|105|1.2|24|0.2|0.9|22|20|Portion
Ketchup zuckerreduziert|55|1.5|10.5|0.2|1.5|8|20|Portion
Mayonnaise 80 %|720|1.2|2|78.5|0|1.8|15|Portion
Mayonnaise light|265|0.8|8.5|25|0.3|4.5|15|Portion
Senf mild|110|6|10|4.5|3|8|10|Portion
Senf scharf|100|6.5|5|5.5|3|4|10|Portion
Barbecuesauce|155|1|36|0.4|0.9|31|20|Portion
Süß-saure Sauce|130|0.4|31|0.2|0.6|27|30|Portion
Sweet Chili Sauce|195|0.4|47|0.2|0.8|43|20|Portion
Sojasauce|65|8.5|6.5|0.1|0.7|2|10|Portion
Teriyakisauce|110|5|21|0.1|0.2|17|20|Portion
Sriracha|95|1.8|18|1.1|2.2|15|10|Portion
Worcestersauce|85|0.4|20|0.1|0|15|5|Portion
Tomatensauce|50|1.5|6.5|1.7|1.7|5|125|Portion
Arrabbiatasauce|60|1.5|6.8|2.6|1.8|5|125|Portion
Passierte Tomaten|29|1.4|4.5|0.2|1.4|4|125|Portion
Dosentomaten stückig|24|1.2|3.6|0.2|1.2|3.4|200|Portion
Tomatenmark|90|4.5|14.5|0.5|4|13|20|Portion
Pesto grün|480|5|6|47.5|2.5|3|25|Portion
Pesto rot|355|4.5|9|32.5|3.5|6|25|Portion
Bolognesesauce|110|7|5|6.7|1.3|3.8|150|Portion
Carbonarasauce|195|5|3.5|17.8|0.1|2|125|Portion
Sauce Hollandaise|420|2.5|3|44|0.1|1.5|50|Portion
Bratensaft|35|1.2|4|1.5|0.2|0.8|80|Portion
Schwammerlsauce|85|2.3|5|6.2|0.6|2|150|Portion
Currysauce|100|1.5|9|6.3|1|5|125|Portion
Joghurtdressing|140|1.5|7.5|11.5|0.2|6.5|30|Portion
Caesar-Dressing|390|2|4.5|40.5|0.2|3|30|Portion
Balsamico-Dressing|270|0.3|11|24.8|0.1|10|20|Portion
Balsamicoessig|88|0.5|19|0|0|17|10|Portion
Apfelessig|22|0|0.9|0|0|0.4|10|Portion
Knoblauchsauce|310|1.2|7|31|0.2|5|30|Portion
Cocktailsauce|330|1|14|30|0.4|11|30|Portion
Sauce Tartare|390|1|6|40|0.3|4.5|30|Portion
Salsa|38|1.2|6.8|0.2|1.6|5|50|Portion
Käsesauce|180|5|7|14.7|0.2|2|50|Portion
Apfelkren|85|0.8|17.5|0.8|2.2|14|30|Portion
#Österreichische Küche
Wiener Schnitzel vom Kalb|225|19|13|10.7|0.7|0.6|200|Portion
Wiener Schnitzel vom Schwein|240|18.5|13.5|12.4|0.7|0.6|200|Portion
Cordon bleu|250|17.5|12.5|14.4|0.7|0.8|220|Portion
Putenschnitzel paniert|215|20|13|9.2|0.7|0.6|200|Portion
Käsespätzle|210|9|22|9.4|1.3|2|350|Portion
Kaiserschmarrn|230|6.5|29|9.7|0.9|13|300|Portion
Apfelstrudel|210|2.8|31|8.2|1.8|17|150|Stück
Topfenstrudel|225|7|27|9.8|0.7|15|150|Stück
Germknödel mit Mohn|265|6.8|42|7.2|2.2|18|200|Stück
Marillenknödel|185|5|30|4.8|1.6|11|80|Stück
Zwetschkenknödel|180|3.6|30|4.8|1.9|11|80|Stück
Topfenknödel|205|8.5|22|9|0.9|6|60|Stück
Mohnnudeln|245|6|36|8|3|12|300|Portion
Buchteln|305|7|46|10|1.6|16|70|Stück
Salzburger Nockerl|190|6.5|23|7.9|0.2|19|200|Portion
Sachertorte|375|4.8|47|18|2.5|36|120|Stück
Linzertorte|430|6.2|51|21.5|2.6|28|100|Stück
Esterházyschnitte|430|7.5|41|25.5|2|33|100|Stück
Cremeschnitte|270|3.8|29|15.2|0.6|17|120|Stück
Krapfen mit Marillenmarmelade|335|6.5|45|13.8|1.6|16|70|Stück
Vanillekipferl|500|6.5|51|29.5|2|20|10|Stück
Lebkuchen|380|6|72|6.5|2.5|40|25|Stück
Zwiebelrostbraten|190|17|4|11.8|0.6|1.5|300|Portion
Szegediner Gulasch|105|8|4.5|5.8|1.6|2.5|350|Portion
Erdäpfelgulasch|95|3|12|3.6|1.9|1.8|350|Portion
Krautfleckerl|130|4|19|3.8|2.2|4|350|Portion
Schinkenfleckerl|185|8.8|18|8.4|0.9|1.5|350|Portion
Tiroler Gröstl|155|8|14|7.3|1.6|1|350|Portion
Beuschel|105|10|5|5|0.4|1.2|300|Portion
Gefüllte Paprika|105|5.8|9|4.8|1.5|4|350|Portion
Faschierte Laibchen|230|16|8|14.8|0.6|1|120|Stück
Faschierter Braten|215|15|7|14|0.5|1|180|Portion
Krautrouladen|100|6.5|6|5.4|1.6|2.5|300|Portion
Reisfleisch|140|8.5|17|4|0.9|1.5|350|Portion
Bauernomelett|165|8|9|10.6|1.1|1.2|300|Portion
Spinat mit Spiegelei und Erdäpfel|95|4.7|7.5|4.8|1.7|1.2|400|Portion
Eiernockerl|190|8.5|18|9|0.9|0.9|350|Portion
Linsen mit Speck|125|8|13|3.6|4.5|1.6|350|Portion
Frittatensuppe|45|2.4|4.5|1.8|0.2|0.6|300|Teller
Grießnockerlsuppe|50|2|5|2.4|0.3|0.4|300|Teller
Leberknödelsuppe|60|3.8|5|2.7|0.4|0.5|300|Teller
Rindsuppe klar|10|1|0.5|0.4|0|0.3|300|Teller
Knoblauchcremesuppe|75|1.7|6|4.9|0.5|1.5|300|Teller
Kürbiscremesuppe|55|1.1|5.5|3.1|1|2.7|300|Teller
Leberkässemmel|285|11|23|16.2|1.3|1.5|180|Stück
Schnitzelsemmel|255|14|29|8.9|1.7|1.8|220|Stück
Wurstsemmel|280|11|35|10.5|1.9|2|100|Stück
Käsesemmel|305|14|33|12.9|1.8|1.8|100|Stück
Schinkensemmel|225|13|34|3.9|1.9|2|100|Stück
Brettljause|290|16|12|19.6|1.6|1.5|300|Portion
Kasnocken|215|9.5|21|10.2|1.2|1.6|350|Portion
Schlutzkrapfen|195|7.5|26|6.5|2|1.5|250|Portion
#Gerichte
Pizza Margherita|240|10|30|8.7|2|3|350|Stück
Pizza Salami|265|11.5|28.5|11.5|1.9|3|380|Stück
Pizza Schinken|230|11.5|28|7.8|1.8|3|380|Stück
Pizza Funghi|220|9.5|28|7.5|2.2|3|380|Stück
Pizza Hawaii|222|10.5|28|7.3|1.9|5|390|Stück
Pizza Tonno|230|12|27|8|1.9|3|390|Stück
Pizza Quattro Formaggi|275|12.5|28|12.3|1.7|2.5|380|Stück
Pizzaschnitte|250|10.5|30|9.6|2|3|150|Stück
Spaghetti Bolognese|140|7.5|18|4.1|1.6|2.5|400|Portion
Spaghetti Carbonara|205|8.5|22|9|1.1|1|350|Portion
Spaghetti Aglio e Olio|190|5|27|6.8|1.7|0.7|350|Portion
Penne Arrabbiata|135|4.3|22|3.1|1.9|2.5|400|Portion
Nudeln mit Tomatensauce|125|4.3|22|2|1.9|2.7|400|Portion
Nudeln mit Pesto|215|6.3|28|8.5|2|1.2|350|Portion
Nudeln mit Thunfisch|150|9.5|19|3.9|1.5|2|400|Portion
Lasagne Bolognese|140|8|12|6.7|1|3|400|Portion
Gemüselasagne|115|4.8|12|5.2|1.6|3.5|400|Portion
Nudelauflauf|165|7.5|18|6.8|1.2|2.2|350|Portion
Mac and Cheese|195|8|20|9.2|1|2|350|Portion
Nudelsalat|185|4.5|21|9.2|1.4|2.5|250|Portion
Chili con Carne|110|8.5|9|4.1|3.2|2.5|400|Portion
Chili sin Carne|85|4.6|11|1.9|4|3|400|Portion
Huhn mit Reis|135|10.5|15.5|3.3|0.5|0.5|400|Portion
Huhn mit Reis und Gemüse|115|9|13.5|2.6|1.2|1.3|450|Portion
Hühnercurry mit Reis|135|8.5|15|4.4|0.9|2|450|Portion
Butter Chicken|140|11|5|8.3|0.9|3|300|Portion
Chicken Tikka Masala|125|11|5|6.6|1|3|300|Portion
Thai-Curry mit Kokosmilch|120|7|6|7.4|1.1|3|350|Portion
Gemüsecurry|90|2.4|9|4.7|2.2|3.5|350|Portion
Linsencurry|110|5.3|12|3.9|3.4|2.5|350|Portion
Linsendal|105|5.8|13|2.7|3.5|1.8|300|Portion
Linsensuppe|65|4.2|8|1.2|2.4|1.2|350|Teller
Minestrone|40|1.6|6|0.9|1.4|1.8|350|Teller
Tomatensuppe|45|1|6|1.8|0.9|4|300|Teller
Gulaschsuppe|65|4.8|5|2.7|0.8|1.3|350|Teller
Hühnersuppe mit Nudeln|40|3|4.5|1.1|0.4|0.6|350|Teller
Ramen|80|5|9|2.7|0.7|0.8|600|Portion
Pho|50|4|6.5|0.9|0.4|0.6|600|Portion
Miso-Suppe|28|2|2.5|1|0.6|0.8|250|Schale
Gebratene Nudeln mit Huhn|165|9|19|5.7|1.4|2|400|Portion
Gebratene Nudeln mit Gemüse|150|4.3|21|5.2|1.8|2.5|400|Portion
Pad Thai|180|8.5|22|6.2|1.3|5|400|Portion
Huhn süß-sauer mit Reis|150|7|24|2.8|0.8|8|450|Portion
Frühlingsrolle|215|5|25|10.3|1.9|2.5|70|Stück
Sommerrolle|105|4.5|18|1.4|1.1|2|80|Stück
Gyoza|195|7.5|24|7.4|1.5|1.5|20|Stück
Bibimbap|130|6.5|16|4.2|1.4|2|500|Portion
Poké-Bowl mit Lachs|150|8|17|5.3|1.6|3|450|Portion
Burrito mit Fleisch|195|9.5|22|7.3|2.7|1.8|350|Stück
Burrito mit Bohnen|180|6.5|26|5|4|1.8|350|Stück
Taco mit Faschiertem|220|11|17|11.8|2.3|1.6|100|Stück
Quesadilla|280|12.5|24|14.7|1.7|1.7|180|Stück
Nachos mit Käse|320|7.5|32|17.7|3|2|200|Portion
Fajita mit Huhn|155|10|16|5.3|2|2.5|300|Portion
Moussaka|140|7|8|8.7|1.7|3|350|Portion
Gyros|215|20|2|14.1|0.3|0.8|200|Portion
Souvlaki|175|22|1.5|9|0.3|0.7|180|Portion
Cevapcici|240|17|1|18.5|0|0.5|150|Portion
Paella|140|8|17|4.2|0.9|1|400|Portion
Ratatouille|55|1.2|5|3.1|1.9|3.8|300|Portion
Shakshuka|85|4.8|4.5|5.1|1.2|3.3|300|Portion
Quiche Lorraine|290|9|19|19.7|0.9|1.5|180|Stück
Flammkuchen|265|8|29|12.8|1.5|2|300|Stück
Börek mit Käse|290|9|28|15.6|1.4|1.8|150|Stück
Börek mit Fleisch|280|10|26|15|1.5|1.5|150|Stück
Gemüseauflauf|95|4|7|5.4|1.8|3|350|Portion
Fischcurry|105|9.5|4|5.5|0.8|2|350|Portion
Lachs mit Gemüse|125|11|3|7.4|1.3|1.8|350|Portion
Steak mit Pommes|205|15|14|9.5|1.5|0.3|400|Portion
Rindfleisch-Stroganoff|140|12|4|8.4|0.5|1.8|350|Portion
Couscous-Salat|140|4|20|4.6|1.9|2.5|250|Portion
Quinoa-Salat|130|4.2|15|5.4|2.4|2|250|Portion
Hühnersalat|115|13|3|5.7|1|1.8|300|Portion
Caesar Salad mit Huhn|140|11|5|8.3|1.1|1.5|350|Portion
Griechischer Salat|95|3.4|3.5|7.3|1.3|2.8|350|Portion
Thunfischsalat|105|9.5|3|5.9|1.1|1.8|300|Portion
Caprese|160|9|2.5|12.6|0.7|2.2|250|Portion
Gemischter Salat ohne Dressing|18|1.1|2.2|0.2|1.4|1.9|200|Portion
Gemischter Salat mit Dressing|65|1|3.5|5|1.2|2.8|200|Portion
Krautsalat|65|1|5.5|4|1.7|4.8|150|Portion
Coleslaw|145|1|9|11.5|1.7|8|120|Portion
Gurkensalat|35|0.6|3.5|2|0.5|3|150|Portion
Tomatensalat|50|0.9|3.2|3.5|1.1|3|150|Portion
Wurstsalat|170|8|2.5|14.2|0.4|1.8|250|Portion
Reissalat|145|3|20|5.6|1|2|250|Portion
#Fast Food & Snacks
Hamburger|255|12.5|29|9.5|1.9|6|110|Stück
Cheeseburger|265|13|27|11.5|1.8|6|120|Stück
Doppel-Cheeseburger|270|15.5|21|13.6|1.5|5|170|Stück
Chickenburger|255|11.5|29|10|1.8|4.5|170|Stück
Veggieburger|225|8|29|8|3|5|200|Stück
Hotdog|265|9.5|25|13.8|1.3|5|130|Stück
Bosna|270|10|25|14.3|1.7|3.5|200|Stück
Kebap im Brot|215|11.5|21|9.2|1.6|2.5|350|Stück
Dürüm Kebap|210|11.5|20|9.2|1.6|2|380|Stück
Kebap-Teller|180|12.5|12|9|1.4|2|450|Portion
Falafel im Brot|220|7|28|8.6|4|3|350|Stück
Döner-Box mit Pommes|230|11|18|12.6|1.7|1.5|350|Portion
Club Sandwich|225|12|20|10.7|1.3|2.5|250|Stück
Thunfisch-Sandwich|220|12|24|8.3|1.5|2.5|200|Stück
Käse-Schinken-Toast|270|14.5|27|11.5|1.7|3|120|Stück
Wrap mit Huhn|200|11.5|21|7.6|1.7|2|250|Stück
Chips|535|6.2|50|34|4.5|1|30|Portion
Chips light|470|7|62|21|5.5|2|30|Portion
Linsenchips|475|13|52|22.5|4.5|2.5|30|Portion
Tortillachips|490|7|61|23|5|1.5|30|Portion
Erdnussflips|510|13|49|28.5|4|3|30|Portion
Salzstangen|380|10.5|75|3.7|3.5|3|30|Portion
Cracker|455|9|65|17|3|5|30|Portion
Popcorn gesalzen|480|9|51|25|10|1|30|Portion
Popcorn süß|430|5.5|72|11.7|7|35|30|Portion
Popcorn ohne Fett|375|12|62|4.5|14.5|0.9|25|Portion
Wasabi-Erbsen|430|15|56|15|7|11|30|Portion
Gemüsechips|500|5|42|33|11|22|30|Portion
Seetang-Snack|480|22|12|33|28|1|5|Portion
#Süßes
Milchschokolade|540|7|56.5|31|2.5|55|25|Portion
Zartbitterschokolade 70 %|580|8|36|42|11|29|25|Portion
Schokolade 85 %|595|10|22|47|13.5|15|25|Portion
Weiße Schokolade|545|6.5|58|31.5|0.2|58|25|Portion
Nussschokolade|560|8.5|50|35|3.5|48|25|Portion
Schokoriegel Karamell|480|4|65|22|1.2|55|50|Stück
Schokoriegel Erdnuss|500|9|58|25.5|2.3|49|50|Stück
Waffelriegel Schokolade|515|6.5|60|27|2|49|42|Stück
Kokosriegel|485|4|58|25|5|48|57|Stück
Neapolitaner-Waffeln|500|6|65|23.5|4|36|75|Packung
Gummibärchen|340|6.5|77|0.2|0.2|50|30|Portion
Lakritze|350|4.5|80|0.8|2|45|30|Portion
Marshmallows|330|3|79|0.1|0.1|60|25|Portion
Zuckerl hart|390|0|97|0.1|0|75|5|Stück
Butterkeks|435|7.5|73|12|2.7|21|6|Stück
Vollkornkeks|450|8|63|17|7|18|12|Stück
Schokokeks|490|6|63|23|3|34|15|Stück
Haferkeks|460|7|63|19|5.5|24|15|Stück
Doppelkeks mit Kakao|480|6|67|20|3|35|20|Stück
Cookie Schokolade|490|5.5|61|24.5|2.8|36|60|Stück
Brownie|420|5.3|51|21|2.5|37|70|Stück
Muffin Schokolade|400|5.6|49|19.6|2|29|90|Stück
Muffin Heidelbeere|360|5|49|15.5|1.3|26|90|Stück
Donut glasiert|420|5.5|49|22|1.5|22|60|Stück
Marmorkuchen|385|6|48|18.3|1.5|26|80|Stück
Käsekuchen|290|7|27|16.8|0.5|19|125|Stück
Topfentorte|255|8|27|12.5|0.5|19|125|Stück
Karottenkuchen|375|5.5|42|20|2.2|28|100|Stück
Apfelkuchen|240|3|34|9.8|1.7|18|125|Stück
Obstkuchen|200|3|33|5.7|1.5|18|125|Stück
Schwarzwälder Kirschtorte|285|3.8|31|15.5|1.2|23|130|Stück
Tiramisu|290|5.2|27|17|0.6|19|150|Portion
Panna cotta|230|2.7|17|16.8|0|16|120|Portion
Mousse au Chocolat|290|5|25|18.5|1.8|23|100|Portion
Bananenbrot|290|5|43|10.5|2.2|21|70|Scheibe
Bananenschnitte|245|3.3|34|10.5|1.2|24|110|Stück
Punschkrapferl|390|4|66|11.5|1.3|52|60|Stück
Schokobanane|390|2.5|63|14|1.5|52|25|Stück
Baklava|430|6|48|23.5|2.5|30|50|Stück
Müsliriegel|415|7|64|13.5|5.5|26|25|Stück
Nussriegel|520|14|36|34|7|25|35|Stück
Dattel-Nuss-Riegel|410|8.5|52|17|7|44|35|Stück
#Sportnahrung
Whey-Protein Pulver|390|78|7|5.5|0.5|5|30|Portion
Whey-Isolat Pulver|370|87|2|1.3|0|1.5|30|Portion
Casein Pulver|365|80|6|2|0.5|4|30|Portion
Veganes Proteinpulver|385|75|5|6.5|4|1.5|30|Portion
Erbsenprotein Pulver|390|80|3|6|2|0.3|30|Portion
Proteinshake mit Wasser|42|8.5|0.8|0.6|0.1|0.5|330|Shake
Proteinshake mit Milch 1,5 %|80|10|5.2|2|0.1|5|350|Shake
Proteindrink Fertigprodukt|62|8|5.5|0.9|0.3|5|330|Flasche
Proteinriegel|365|33|33|12|7|4|50|Stück
Proteinriegel low sugar|355|36|19|12.5|12|2.5|60|Stück
Protein-Chips|400|40|33|11|4|3|30|Portion
Protein-Cookie|390|25|38|15|6|12|60|Stück
Weight Gainer Pulver|385|25|65|3.5|3|10|100|Portion
Maltodextrin|380|0|95|0|0|5|40|Portion
Energie-Gel|260|0|65|0|0|25|40|Stück
Energieriegel|375|7|66|8|5|35|50|Stück
Isotonisches Getränk|25|0|6|0|0|5|500|Flasche
Kreatin Monohydrat|0|0|0|0|0|0|5|Portion
#Getränke
Wasser|0|0|0|0|0|0|250|Glas
Mineralwasser|0|0|0|0|0|0|250|Glas
Tee ungesüßt|1|0|0.2|0|0|0|250|Tasse
Früchtetee ungesüßt|1|0|0.2|0|0|0|250|Tasse
Tee mit Zucker|17|0|4|0|0|4|250|Tasse
Kaffee schwarz|2|0.1|0.3|0|0|0|150|Tasse
Espresso|5|0.2|1|0.1|0|0|40|Tasse
Verlängerter mit Milch|10|0.5|0.9|0.4|0|0.7|150|Tasse
Cappuccino|35|2|3|1.7|0|2.9|180|Tasse
Melange|32|1.7|2.6|1.7|0|2.5|200|Tasse
Latte Macchiato|44|2.4|3.6|2.2|0|3.5|300|Glas
Flat White|45|2.6|3.7|2.2|0|3.6|180|Tasse
Eiskaffee mit Vanilleeis|95|2|12|4.4|0.1|11|300|Glas
Kaffeedrink Becher|62|2.8|8.5|1.8|0|8.3|230|Becher
Heiße Schokolade|88|3.4|11|3.3|0.6|10.5|250|Tasse
Chai Latte|65|2|10|1.8|0|9.5|300|Tasse
Matcha Latte|42|2.3|4|1.8|0.2|3.8|300|Tasse
Cola|42|0|10.6|0|0|10.6|330|Dose
Cola Zero|0|0|0|0|0|0|330|Dose
Cola light|0|0|0|0|0|0|330|Dose
Orangenlimonade|39|0.1|9.5|0|0|9.3|330|Dose
Orangenlimonade zuckerfrei|3|0|0.4|0|0|0.4|330|Dose
Zitronenlimonade|40|0|9.8|0|0|9.6|330|Dose
Kräuterlimonade|38|0|9.2|0|0|9.2|330|Dose
Kräuterlimonade zuckerfrei|2|0|0.2|0|0|0.2|330|Dose
Tonic Water|35|0|8.6|0|0|8.4|250|Glas
Bitter Lemon|43|0|10.5|0|0|10.3|250|Glas
Eistee Pfirsich|28|0|6.8|0|0|6.7|500|Flasche
Eistee Zitrone|28|0|6.8|0|0|6.7|500|Flasche
Eistee zuckerfrei|2|0|0.2|0|0|0|500|Flasche
Energydrink|46|0|11|0|0|11|250|Dose
Energydrink zuckerfrei|3|0|0.2|0|0|0|250|Dose
Apfelsaft|46|0.1|11|0.1|0.1|10|250|Glas
Apfelsaft gespritzt|24|0.1|5.6|0|0|5.2|500|Glas
Orangensaft|45|0.7|9.7|0.2|0.2|8.6|250|Glas
Multivitaminsaft|50|0.4|11.7|0.1|0.3|11|250|Glas
Traubensaft|68|0.3|16.4|0.1|0.1|16|250|Glas
Tomatensaft|18|0.8|3|0.1|0.6|2.7|250|Glas
Karottensaft|34|0.7|7|0.1|0.7|6|250|Glas
Johannisbeernektar|52|0.2|12.6|0|0.1|12.3|250|Glas
Marillennektar|56|0.3|13.3|0.1|0.4|12.8|250|Glas
Holundersaft gespritzt|28|0|6.8|0|0|6.8|250|Glas
Kokoswasser|19|0.3|4.4|0|0.1|4|250|Glas
Smoothie Rote Früchte|54|0.6|12|0.2|1.3|11|250|Glas
Smoothie Mango|58|0.5|13|0.2|1|12|250|Glas
Grüner Smoothie|45|0.7|9.2|0.2|1.6|8|250|Glas
Milchshake Vanille|112|3.4|16|3.9|0|15.5|300|Glas
Milchshake Schokolade|118|3.4|18.5|3.3|0.5|17.5|300|Glas
Kombucha|18|0|4.3|0|0|4|330|Flasche
Sirup verdünnt 1:7|32|0|7.9|0|0|7.8|250|Glas
Alkoholfreies Bier|25|0.3|5.4|0|0|2.7|500|Flasche
Malzbier|48|0.5|11.3|0|0|8.5|500|Flasche
#Schokolade & Riegel
Nutella|539|6.3|57.5|30.9|3.5|56.3|15|Teelöffel
Snickers|484|8.7|60.3|22.6|2|51.4|50|Riegel
Mars|449|4|69.8|16.6|1|59.9|51|Riegel
Twix|495|4.4|64.6|23.9|1.5|48.8|50|Packung
Bounty|487|3.7|58.9|25.7|3|48.2|57|Packung
Milky Way|448|3.7|71.4|16.1|0.8|61.8|22|Riegel
Maltesers|498|7.9|61.7|24.1|1|52.7|37|Packung
M&M's Peanut|512|9.7|59.4|25.4|2.8|52.8|45|Packung
M&M's Choco|482|4.5|69.7|19.9|2|66.5|45|Packung
KitKat|514|5.9|62.7|25.8|2.2|49.5|42|Riegel
KitKat Chunky|519|6.2|60.7|27.6|1.8|51.9|40|Riegel
Lion|492|4.9|67.4|21.9|1.5|51.6|42|Riegel
Smarties|468|4|70.9|17.5|2.3|62.8|38|Packung
After Eight|428|2.5|72.6|12.8|2|67|8|Täfelchen
Milka Alpenmilch|539|6.3|58.5|31|1.8|57.5|25|Rippe
Milka Ganze Haselnüsse|551|7.5|49.5|35.5|3|48|25|Rippe
Milka Oreo|549|5|58|33|1.6|52|25|Rippe
Milka Noisette|548|6.1|57|33|2.2|56|25|Rippe
Milka Tender|430|4.7|52|22|1.3|36|37|Stück
Lila Pause Erdbeer|523|4.6|60|29.5|1.3|58|34|Riegel
Daim|536|3.4|61.5|30|1.4|59|28|Riegel
Toblerone Milch|534|5.6|60|30|2.2|59|25|Zacken
Ritter Sport Alpenmilch|553|7.2|54|34|2.5|53|25|Stücke
Ritter Sport Nugat|560|5.6|54|35.7|2.9|51|25|Stücke
Ritter Sport Voll-Nuss|577|8.5|44|41|4|43|25|Stücke
Ritter Sport Marzipan|501|6.8|53|27|6|49|25|Stücke
Ritter Sport Joghurt|574|6.5|52|37.5|1.2|51|25|Stücke
Lindt Lindor Milch|616|4.8|45|46|1.8|43|12.5|Kugel
Lindt Excellence 70 %|566|9.5|34|41|12|29|20|Stücke
Lindt Excellence 85 %|584|12.5|22|46|14|15|20|Stücke
Lindt Goldhase Milch|540|7.1|55|32|2|54|25|Portion
Ferrero Rocher|603|8.2|44.4|42.7|4.5|39.9|12.5|Stück
Raffaello|628|7.2|38.3|48.6|5|33|10|Stück
Mon Chéri|451|3|52|19.5|2.4|45|10.5|Stück
Duplo|555|6|56|33.8|2.4|51|18|Riegel
Hanuta|539|7.9|53.5|32|3.6|39|22|Stück
Kinder Riegel|566|8.7|53.5|35|1|53.3|21|Riegel
Kinder Schokolade|566|8.7|53.5|35|1|53.3|12.5|Riegel
Kinder Bueno|572|8.6|49.5|37.3|2.4|41.2|43|Packung
Kinder Country|561|8.7|53.8|34.3|1.2|46|23.5|Riegel
Kinder Joy|557|8.6|53.3|34.2|1.5|52.6|20|Stück
Kinder Überraschung|566|8.7|53.5|35|1|53.3|20|Ei
Kinder Pinguí|450|7|38|29.7|1.3|30|30|Stück
Kinder Maxi King|530|8.1|36.5|38.8|1.8|30|35|Stück
Milchschnitte|421|7.9|34.4|27.9|1|29.5|28|Stück
Yogurette|576|4.7|55|37.3|0.8|54.8|12.5|Riegel
Giotto|561|8.5|49|36.5|3|42|4.3|Kugel
Nimm2 Bonbons|389|0|92.5|0.1|0|71|6|Bonbon
Werther's Original Bonbons|424|0.1|85.7|8.9|0.1|71|5|Bonbon
Corny Müsliriegel Schoko|443|6.2|66|16|4.6|28|25|Riegel
Corny Big Erdnuss-Schoko|466|9|60|20|4|28|50|Riegel
Nussini Riegel|560|6|54|35|3|48|31|Riegel
Knoppers|546|9.2|50.5|33.5|3|35|25|Stück
Knoppers NussRiegel|535|8.8|51|32|3.4|36|40|Riegel
Balisto Korn-Mix|499|6.8|60|25|4|41|37|Packung
Oreo Kekse|474|5.4|68|19|2.7|38|11|Keks
Prinzen Rolle|476|5.9|69|19|3.6|33|25|Keks
Leibniz Butterkeks|440|8.1|74|12|2.5|22|5|Keks
Leibniz Choco|503|7.7|62|24|3|37|14|Keks
Pick Up Choco|514|6.4|62|26|3|36|28|Riegel
#Österreichische Süßigkeiten
Manner Neapolitaner|512|5.7|63|25|4.7|46|25|3 Schnitten
Manner Neapolitaner Vollkorn|498|7.6|55|25|8.4|34|25|3 Schnitten
Manner Zitronen Schnitten|512|3.7|68|25|1.6|46|25|3 Schnitten
Manner Mozart Mignon|520|5.6|63|26|3|49|25|Portion
Casali Rum-Kokos|467|2.9|67|18.5|3|59|8|Kugel
Casali Schoko-Bananen|402|2.4|77|9|1.7|63|12|Stück
Napoli Dragee Keksi|482|6.7|67|20|2.6|51|30|Portion
Mozartkugel|480|5.5|58|24|3.5|52|20|Kugel
Mirabell Mozartkugel|486|5.4|59|24.5|3.4|53|17|Kugel
Bensdorp Schokolade Milch|540|7|56|32|2|55|25|Rippe
Bobby Riegel|460|4.4|69|18|2|55|40|Riegel
Heindl Schoko-Maroni|440|4|58|20|4|46|13|Stück
Niemetz Schwedenbombe|427|3.8|61|18|2.5|50|20|Stück
Tortenecken Manner|525|6|60|28|4|43|25|Stück
Haribo Goldbären|343|6.9|77|0.5|0|46|25|Portion
Haribo Tropifrutti|344|6.6|78|0.5|0|46|25|Portion
Haribo Happy Cola|348|7.7|78|0.5|0|47|25|Portion
Haribo Saure Pommes|355|6|80|0.5|0|52|25|Portion
Haribo Phantasia|343|6.6|77|0.5|0|46|25|Portion
Haribo Color-Rado|362|5.8|78|2.2|0.5|49|25|Portion
Haribo Lakritz Schnecken|325|5|74|0.5|2|41|25|Portion
Haribo Pico-Balla|364|2.3|80|3|0.5|51|25|Portion
Trolli Saure Glühwürmchen|337|5.5|78|0.2|0|50|25|Portion
Katjes Yoghurt-Gums|335|0.1|82|0.2|0|52|25|Portion
Katjes Grün-Ohr Hase|337|0.1|82|0.2|0|53|25|Portion
Maoam Kaubonbons|393|1.1|82|6.5|0|58|22|Stange
Mentos Mint|385|0|91|2|0|71|2.7|Dragee
Fritt Kaustreifen|394|1.5|83|6.2|0|56|11.6|Streifen
Chupa Chups Lolly|387|0|96|0.1|0|77|12|Lolly
Tic Tac Mint|389|0|96|0.5|0|94|0.5|Dragee
Skittles|401|0|90.6|4.2|0|89.8|38|Packung
Sour Patch Kids|356|0.1|88|0.1|0|70|28|Portion
Popcorn salzig|476|9|54|22|12|1|50|Portion
Popcorn Mikrowelle Butter|495|8|52|27|10|1.5|45|Portion
Zuckerwatte|390|0|98|0|0|98|30|Portion
Gebrannte Mandeln|500|12|50|27|6|46|50|Portion
#Chips & Snacks
Pringles Original|536|5.9|51|34|4|0.7|30|Portion
Pringles Sour Cream & Onion|529|5.8|53|32|3.8|2.5|30|Portion
Pringles Paprika|533|6|52|33|4|2.5|30|Portion
Pringles Hot & Spicy|530|6|52|32|3.6|2.5|30|Portion
Kelly's Chips Classic|530|6|50|33|4.5|0.5|30|Portion
Kelly's Chips Paprika|530|6.2|50|33|4.5|2.5|30|Portion
Kelly's Riffels|529|6.2|50|33|4.5|2|30|Portion
Kelly's Popcorn|470|9|55|21|11|1|30|Portion
Kelly's Snips|495|10|56|24.5|4|2.5|30|Portion
Soletti Salzstangen|378|11|76|3.2|4|2.5|30|Portion
Funny-frisch Chips Ungarisch|535|5.7|50|34|4.4|2.9|30|Portion
Funny-frisch Chipsfrisch Gesalzen|539|5.5|49|35|4.3|0.5|30|Portion
Funny-frisch Erdnuss Flippies|501|12|52|26|3.7|2.2|30|Portion
Lay's Classic|536|6.2|50|34|4.3|0.5|30|Portion
Doritos Nacho Cheese|497|7|59|25|5|3|30|Portion
Doritos Sweet Chili|492|6.4|60|24|5.5|4.7|30|Portion
Cheetos Käse|503|6.5|60|26|1.5|5|30|Portion
Takis Fuego|490|6|58|26|5|2|30|Portion
Chio Tortillas Original|489|6.2|63|23|5|0.7|30|Portion
Crunchips Paprika|526|5.7|51|32|4.3|2.9|30|Portion
NicNac's|506|14|44|30|4|7|30|Portion
TUC Original|482|8.3|63|21|2.4|7.2|4|Cracker
Reiswaffel Schoko|495|6|63|24|3|33|17|Stück
Erdnüsse geröstet gesalzen|613|26|13|49|7.5|5|30|Portion
Wasabi-Nüsse|460|15|56|18|4|10|30|Portion
Minisalami Snack|485|24|1.5|42|0.5|1|25|Stück
#Eis
Magnum Classic|296|3.5|29.5|18|1.5|26|79|Stück
Magnum Mandel|328|4.9|30|20.5|2|26|82|Stück
Magnum White|293|3.5|32|16.5|0|29.5|79|Stück
Magnum Double Karamell|357|3.5|37|21.5|1.5|32|73|Stück
Cornetto Classico|304|4|34|17|1.5|22|75|Stück
Cornetto Erdbeer|252|2.3|38|10|1|25|79|Stück
Twister Eis|105|0.7|21|2|0.3|17|80|Stück
Solero Exotic|97|1.3|17|2.7|0.5|15|92|Stück
Calippo Cola|84|0|20.5|0|0|16|105|Stück
Jolly Eskimo|81|0.1|20|0|0.2|17|63|Stück
Eskimo Twinni|85|0.3|20|0.4|0.3|17|70|Stück
Brickerl Eskimo|262|3|26|16|1|23|42|Stück
Nogger Classic|321|4|31|20|1.8|26|72|Stück
Capri Eis|81|0.1|20|0|0.2|18|57|Stück
Ben & Jerry's Cookie Dough|270|4|31|14|1|25|85|Portion
Ben & Jerry's Chocolate Fudge Brownie|255|4.5|29|13|2|25|85|Portion
Ben & Jerry's Peanut Butter Cup|300|6|26|19|1.5|22|85|Portion
Häagen-Dazs Vanilla|247|4.2|19.6|16.6|0|18|83|Portion
Kinder Bueno Eis|310|4.5|33|17.5|1|26|60|Stück
Snickers Eis|360|7|35|21|1.5|28|46|Riegel
Oreo Eis Sandwich|290|3.5|41|12.5|1.5|24|50|Stück
McFlurry|185|4|27|6.5|0.5|21|180|Becher
Eiskugel Milcheis|200|3.5|24|10|0.5|21|60|Kugel
Eiskugel Fruchteis|120|0.5|29|0.3|0.7|26|60|Kugel
Eiskaffee mit Schlag|120|2|13|6.5|0|12|300|Glas
#Fast Food
Big Mac|235|12.5|19.5|11.5|1.4|4|216|Stück
Cheeseburger McDonald's|258|13.5|26|10.5|1.8|6|116|Stück
Hamburger McDonald's|243|12.5|29|8|1.9|6|105|Stück
McChicken|237|10|24.5|10.5|1.7|3.2|178|Stück
McRib|236|10.5|21.5|11.8|1.3|5|211|Stück
Double Cheeseburger McDonald's|270|16.5|19|14|1.3|4.5|165|Stück
Chicken McNuggets|250|15.5|17|13|1|0.3|17|Stück
McDonald's Pommes|289|3.2|36|14|3.7|0.4|114|Mittel
McToast Käse-Schinken|258|14|28|9.5|1.7|3|95|Stück
Chicken Wrap McDonald's|224|11|22|10|1.5|2.5|200|Stück
Apfeltasche McDonald's|290|2.5|33|16|1.5|12|80|Stück
Whopper|233|10|18|13|1.3|4|274|Stück
Whopper Jr.|237|10.5|21|12.5|1.5|4.5|145|Stück
Chili Cheese Burger|260|14|22|13|1.5|4.5|125|Stück
Onion Rings|330|4.5|38|17.5|3|5|90|Portion
Chili Cheese Nuggets|300|8|28|17|2|2|19|Stück
Crispy Chicken Burger|245|10|25|11.5|1.6|3.5|180|Stück
KFC Zinger Burger|240|12|23|11|1.5|3|185|Stück
KFC Hot Wings|298|18|13|19|1|0.5|25|Stück
KFC Filet Bites|230|19|14|11|1|0.3|20|Stück
KFC Coleslaw|125|1|10|9|1.7|9|110|Portion
Subway Chicken Teriyaki|140|10|21|2|1.5|6|270|15 cm
Subway Italian B.M.T.|185|9|18|8|1.5|3|230|15 cm
Subway Veggie Delite|125|5|22|1.5|2|3.5|165|15 cm
Döner Kebab|215|12|20|9.5|1.7|2.5|400|Stück
Dürüm Döner|210|11|20|9.5|1.5|2|420|Stück
Lahmacun|215|9|28|7.5|2|2.5|250|Stück
Pide mit Käse|260|11|32|10|1.7|2|300|Stück
Hot Dog|255|9.5|23|14|1.2|4|150|Stück
Leberkäsesemmel|280|12|22|16|1.2|1.5|200|Stück
Currywurst mit Sauce|215|9|9|16|0.7|7|250|Portion
Pizza Margherita Restaurant|235|10|31|8|2|3|350|Stück
Pizza Salami Restaurant|255|11|29|10.5|2|3|380|Stück
Pizza Prosciutto Restaurant|225|11.5|28.5|7.5|2|3|390|Stück
Starbucks Caramel Frappuccino|95|1.3|14|3.8|0|13.5|355|Tall
Starbucks Caffè Latte|54|3.5|5|2.2|0|5|355|Tall
Bubble Tea Milchtee|75|0.7|15.5|1.2|0|11|500|Becher
Churros mit Zucker|390|5|48|20|2|13|60|Portion
Donut mit Schokoglasur|420|5.5|50|22|2|23|60|Stück
#Tiefkühl
Dr. Oetker Ristorante Mozzarella|253|10|24|12.5|1.7|3|335|Pizza
Dr. Oetker Ristorante Salami|274|10|25|14.5|1.8|3|320|Pizza
Dr. Oetker Ristorante Prosciutto|226|9.8|25|9.3|1.6|3|330|Pizza
Dr. Oetker Ristorante Thunfisch|241|10|23|11.5|1.7|3|355|Pizza
Dr. Oetker Ristorante Quattro Formaggi|265|10|25|13.5|1.4|3|340|Pizza
Dr. Oetker Die Ofenfrische Salami|251|10.5|31|9|2|4|390|Pizza
Wagner Steinofen Salami|258|10.5|27|11.5|1.8|3|320|Pizza
Wagner Big City Pizza|255|10.5|30|10|1.8|4|400|Pizza
Gustavo Gusto Margherita|228|9.8|29|7.5|2|2.5|410|Pizza
Bistro Baguette Salami|261|10|28|11.5|2|3.5|125|Stück
Iglo Fischstäbchen|188|13|15|8.5|1.2|0.7|30|Stück
Iglo Chicken Nuggets|227|13.5|17|11.5|1.5|0.7|20|Stück
Iglo Cremespinat|48|2.3|4|2.2|1.5|1.5|150|Portion
Iglo Schlemmerfilet Bordelaise|175|11.5|8|10.5|0.7|1.5|190|Portion
Lasagne Bolognese tiefgekühlt|140|7|12.5|6.8|1.2|3|400|Packung
Kroketten tiefgekühlt|190|3|24|8.5|2.5|0.7|150|Portion
Potato Wedges tiefgekühlt|155|2.5|23|5.5|3|0.5|150|Portion
Frühlingsrollen tiefgekühlt|195|5|24|8.5|2|3|50|Stück
Germknödel tiefgekühlt|285|7|50|6|2|15|150|Stück
Marillenknödel tiefgekühlt|190|4.5|34|3.5|1.5|11|70|Stück
Apfelstrudel tiefgekühlt|230|3|33|9.5|2|15|150|Stück
Topfenstrudel tiefgekühlt|245|7|30|10.5|1|14|150|Stück
#Fertiggerichte
Ravioli in Tomatensauce Dose|82|3|13.5|1.7|1|3|400|Portion
Maggi 5 Minuten Terrine Spaghetti|95|2.8|16|2.1|1|3|305|Becher
Knorr Spaghetteria Carbonara|120|4|18|3.5|0.8|2|300|Portion
Yum Yum Instantnudeln zubereitet|75|1.6|10|3.2|0.5|0.5|360|Packung
Cup Noodles zubereitet|85|2|11|3.5|0.7|0.8|320|Becher
Kaiserschmarrn fertig|240|7|35|7.5|1.2|14|250|Portion
Käsespätzle fertig|195|8|21|8.5|1.2|1.5|350|Portion
#Limo & Energy
Coca-Cola|42|0|10.6|0|0|10.6|330|Dose
Coca-Cola Zero|0|0|0|0|0|0|330|Dose
Fanta Orange|38|0|9|0|0|9|330|Dose
Sprite|34|0|8.2|0|0|8.2|330|Dose
Pepsi|43|0|10.9|0|0|10.9|330|Dose
Pepsi Max|0|0|0|0|0|0|330|Dose
Almdudler|35|0|8.5|0|0|8.5|350|Flasche
Red Bull|46|0|11|0|0|11|250|Dose
Red Bull Sugarfree|3|0|0|0|0|0|250|Dose
Monster Energy|48|0|12|0|0|11|500|Dose
Monster Energy Ultra|3|0|0.9|0|0|0|500|Dose
Rauch Eistee Pfirsich|29|0|7|0|0|6.9|500|Flasche
Capri-Sun Orange|20|0|4.7|0|0|4.6|200|Beutel
Gatorade|24|0|5.9|0|0|5.9|500|Flasche
Powerade Mountain Blast|17|0|4.1|0|0|4.1|500|Flasche
Schartner Bombe Orange|38|0|9.3|0|0|9.2|330|Dose
Spezi|43|0|10.5|0|0|10.5|330|Flasche
Dr Pepper|27|0|6.9|0|0|6.9|330|Dose
7UP|42|0|10.5|0|0|10.5|330|Dose
Mezzo Mix|43|0|10.6|0|0|10.5|330|Flasche
Fritz-Kola|42|0|9.9|0|0|9.9|330|Flasche
Club-Mate|20|0|5|0|0|5|500|Flasche
Vitamin Water|19|0|4.5|0|0|4.5|500|Flasche
#Protein & Fitness
Barebells Riegel|360|36|29|15|6|2.5|55|Riegel
ESN Designer Bar|370|33|33|16|8|3|45|Riegel
More Protein Bar|360|33|32|14|9|3|50|Riegel
Snickers Hi Protein|390|33|35|14|2|18|57|Riegel
Mars Hi Protein|370|32|38|11|2|22|59|Riegel
Corny Protein Riegel|376|30|36|14|5|3|50|Riegel
Ehrmann High Protein Pudding|76|10|5.5|1.5|0.2|4.5|200|Becher
Milbona High Protein Pudding|76|10|5.7|1.5|0.2|4.5|200|Becher
High Protein Joghurt|61|10|5|0.1|0|4.5|200|Becher
High Protein Milchreis|89|8.5|11|1.2|0.3|4.5|180|Becher
Protein Chips|400|38|33|12|6|3|40|Packung`;
const norm=s=>String(s||'').toLowerCase().replace(/ı/g,'i').replace(/œ/g,'oe').replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9а-я]+/g,' ').trim();
/* other words people use for the same food */
const MORE={'Manner Neapolitaner':'schnitten waffeln','Manner Neapolitaner Vollkorn':'schnitten waffeln','Neapolitaner-Waffeln':'schnitten'};
const foods=[],cats=[];let cat='';
RAW.split('\n').forEach(l=>{if(l[0]==='#'){cat=l.slice(1);cats.push(cat);return;}const p=l.split('|'),n=p.slice(1,8).map(Number),ml=cat==='Getränke'||cat==='Limo & Energy'||/^(Starbucks|Bubble Tea|Eiskaffee)/.test(p[0])||p[8]==='Glas'||p[0]==='Isotonisches Getränk'||/^Protein(shake|drink)/.test(p[0]);foods.push({name:p[0],kcal:n[0],protein:n[1],carbs:n[2],fat:n[3],fiber:n[4],sugar:n[5],portion:n[6],label:p[8],cat,unit:ml?'ml':'g',drink:ml,key:norm(p[0])+(MORE[p[0]]?' '+MORE[p[0]]:''),...(p[0]==='Manner Neapolitaner'?{boost:3}:{})});});
const SYN={kartoffel:'erdapfel',kartoffeln:'erdapfel',pommes:'pommes',quark:'topfen',brotchen:'semmel',hahnchen:'huhn',hahnchenbrust:'huhnerbrust',hendl:'huhn',poulet:'huhn',paradeiser:'tomate',aubergine:'melanzani',blumenkohl:'karfiol',rosenkohl:'kohlsprossen',hackfleisch:'faschiertes',hack:'faschiertes',sahne:'obers',pfannkuchen:'palatschinken',pilze:'champignons',pfifferlinge:'eierschwammerl',aprikose:'marille',aprikosen:'marillen',pflaume:'zwetschken',pflaumen:'zwetschken',frikadelle:'faschierte laibchen',feldsalat:'vogerlsalat',meerrettich:'kren',eis:'speiseeis',weisskohl:'weisskraut',rotkohl:'rotkraut',joghurt:'joghurt',jogurt:'joghurt',yoghurt:'joghurt',eier:'ei',nudel:'nudeln',pasta:'nudeln',reiswaffeln:'reiswaffel',wurstel:'frankfurter',wiener:'wiener',doner:'kebap',kebab:'kebap',whey:'whey',eiweisspulver:'whey',proteinpulver:'proteinpulver',haferbrei:'haferbrei',porridge:'haferbrei',sprudel:'mineralwasser',coke:'cola',brause:'limonade',pute:'puten',truthahn:'puten',kichererbse:'kichererbsen',bohne:'bohnen',nuss:'nusse',cashew:'cashews',mandel:'mandeln',walnuss:'walnusse',beere:'beeren',erdbeere:'erdbeeren',ruhreier:'ruhrei',steak:'steak',schnitzel:'schnitzel',kakao:'kakao'};
const dist=(a,b,m)=>{if(Math.abs(a.length-b.length)>m)return 9;let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let q=[i],lo=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(r[j]+1,q[j-1]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));lo=Math.min(lo,q[j]);}if(lo>m)return 9;r=q;}return r[b.length];};
function scoreKey(key,terms){
 const words=key.split(' ');let s=0;
 for(const alt of terms){let best=0;for(const t of alt){for(let i=0;i<words.length;i++){const w=words[i];let v=0;if(w===t)v=100;else if(w.startsWith(t))v=80-Math.min(20,w.length-t.length);else if(t.length>2&&w.includes(t))v=45;else if(t.length>3){const m=t.length>6?2:1,d=dist(t,w.slice(0,t.length+1),m)<=m||dist(t,w,m)<=m;if(d)v=30;}if(v&&i===0)v+=12;best=Math.max(best,t===alt[0]?v:v-3);}}if(!best)return 0;s+=best;}
 return s-key.length*.15-(/ mit | in | im /.test(key)?7:0)+(/ (gekocht|gebraten|natur|frisch)$/.test(key)?4:/ (roh|trocken|pulver)$/.test(key)?-3:0);
}
const synOf=t=>SYN[t]||(t.length>4?SYN[Object.keys(SYN).find(k=>k.length>4&&dist(t,k,t.length>7?2:1)<=(t.length>7?2:1))]:null);
/* "magertopfen", "mannerschnitten": a word no food knows is cut into two that exist */
let voc=null;const known=w=>voc.has(w)||w in SYN;
function split(q){
 if(!voc){voc=new Set(['mager']);foods.forEach(f=>f.key.split(' ').forEach(w=>w.length>2&&voc.add(w)));}
 return norm(q).split(' ').filter(Boolean).flatMap(t=>{if(t.length<7||known(t)||[...voc].some(w=>w.startsWith(t)))return [t];let b=null;for(let i=3;i<=t.length-3;i++){const x=t.slice(0,i),y=t.slice(i);for(const [p,q] of [[x,y],[x.replace(/(s|n)$/,''),y]])if(p.length>2&&known(p)&&(known(q)||q.length>4&&[...voc].some(w=>w.startsWith(q)))&&(!b||Math.min(p.length,q.length)>Math.min(b[0].length,b[1].length)))b=[p,q];}return b||[t];}).join(' ');
}
const terms=q=>split(q).split(' ').filter(Boolean).map(t=>{const s=synOf(t);return s&&s!==t?[t,...s.split(' ')]:[t];});
/* the big groups people look for first: whole categories, plus single foods from others */
const GROUPS={
 'Fleisch und Wurst':['🥩',['Geflügel','Rind & Kalb','Schwein & Wild','Wurst & Schinken'],['Cevapcici','Faschierte Laibchen','Gyros','Souvlaki','Minisalami Snack']],
 'Fisch und Meeresfrüchte':['🐟',['Fisch & Meeresfrüchte'],['Thunfischsalat','Lachs mit Gemüse','Fischcurry','Iglo Fischstäbchen','Iglo Schlemmerfilet Bordelaise']],
 'Tiefkühl':['🧊',['Tiefkühl'],['Beerenmischung tiefgekühlt','Blattspinat tiefgekühlt','Gemüsemischung tiefgekühlt','Wok-Gemüse tiefgekühlt','Fischstäbchen','Chicken Nuggets','Pommes aus dem Ofen']],
 'Fertiggerichte':['🍲',['Fertiggerichte'],['Lasagne Bolognese tiefgekühlt','Tortellini mit Käse gekocht','Tortellini mit Fleisch gekocht','Ravioli mit Spinat','Gnocchi','Schupfnudeln','Baked Beans','Falafel','Milchreis Becher','High Protein Milchreis','Germknödel tiefgekühlt']]};
const group=n=>{const g=GROUPS[n];return g?[...g[1].map(c=>[c,foods.filter(f=>f.cat===c)]),['Passt auch dazu',g[2].map(x=>foods.find(f=>f.name===x)).filter(Boolean)]].filter(x=>x[1].length):[];};
window.mfitFoods={list:foods,groups:Object.entries(GROUPS).map(([n,g])=>[n,g[0]]),group,cats,norm,syn:synOf,split,
 search(q,limit=40,extra=[]){const t=terms(q);if(!t.length)return [];const L=window.mfitLang?.()||'de',alt=f=>{if(L==='de')return 0;if(!f.tk||f.tl!==L){Object.defineProperty(f,'tk',{value:norm(window.mfitTr(f.name)),configurable:true});Object.defineProperty(f,'tl',{value:L,configurable:true});}return scoreKey(f.tk,t);};
  return [...extra,...foods].map(f=>{const s=Math.max(scoreKey(f.key||norm(f.name),t),alt(f));return [s>0?s+(f.boost||0):0,f];}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,limit).map(x=>x[1]);}};
})();
