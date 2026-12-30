export const why = photo => `<section class="local-story why" id="dlaczego">
<div class="story-copy">
<p class="pmu-home-kicker">Bogusława Herda · Autorka techniki Silky</p>
<h2>Dlaczego warto przyjechać z Katowic?</h2>
<p>Jeśli masz przed sobą godzinę drogi, pewnie chcesz wiedzieć, jak będą wyglądały Twoje brwi. W mojej technice Silky zaczynam od tego, jak rosną Twoje własne włoski. Sprawdzam, gdzie łuk jest pełny, a gdzie wystarczy dorysować kilka cienkich linii.</p>
<p>Zanim sięgnę po pigment, obejrzysz w lustrze rysunek wstępny. Możesz poprosić o delikatniejszy początek brwi, inny kształt końcówki albo mniej wyrazisty kolor. Do zabiegu przejdziemy, gdy zaakceptujesz projekt.</p>
<div class="story-links"><a href="#prace">Zobacz brwi Silky</a><a href="/o-mnie/#mistrzostwa">Moje osiągnięcia</a></div>
</div>
<figure class="bh-work">${photo}<figcaption>Wicemistrzyni świata PMU <span>Monachium · 2023</span></figcaption></figure>
</section>`;

export const previous = `<div class="old-work">
<div><p class="pmu-home-kicker">Makijaż permanentny po latach</p><h3>Masz już pigment w skórze?</h3>
<p>Przed wyjazdem prześlij zdjęcie bez makijażu i przybliżoną datę zabiegu. Łatwiej ustalimy, co zarezerwować w Booksy.</p>
<a href="/makijaz-permanentny-bielsko/#kwalifikacja-pmu">Opisz wcześniejszą pigmentację</a>
</div>
<div class="old-options">
<details><summary>Odświeżenie brwi, ust lub kresek</summary><p>Jeśli od pigmentacji w moim gabinecie minęły najwyżej dwa lata, zapytaj o odświeżenie. Brwi kosztują 500–700 zł, usta 700 zł, a kreski 350–600 zł. Na każdą z tych wizyt przewiduję godzinę.</p><a href="/poradnik/odswiezenie-makijazu-permanentnego-cena/">Kiedy wrócić na odświeżenie?</a></details>
<details><summary>Poprawa po innym salonie</summary><p>Najpierw ocenię, czy można zmienić kolor i kształt na obecnym pigmencie. Konsultacja trwa 30 minut i kosztuje 50 zł. Naprawę wyceniam indywidualnie.</p><a href="/cennik-makijaz-permanentny/#price-group-0">Sprawdź zakres konsultacji</a></details>
<details><summary>Rozjaśnianie i usuwanie PMU</summary><p>Jeżeli dotychczasowa pigmentacja jest zbyt mocna, omówimy laser lub remover. Jedna sesja kosztuje 200–400 zł. Laser zajmuje około 40 minut, a zabieg preparatem Bye-Bye około godziny.</p><a href="/usuwanie-makijazu-permanentnego/">Jak wygląda usuwanie PMU?</a></details>
</div>
</div>`;

const katowiceTrain = `<details><summary>Przyjeżdżam pociągiem z Katowic</summary>
<p>Na linii S5 sprawdź połączenie ze stacji Katowice, Katowice Ligota, Katowice Piotrowice lub Katowice Podlesie. Wybierz kurs do stacji Bielsko-Biała Główna. Przed wyjazdem sprawdź postoje i ewentualną komunikację zastępczą.</p>
<div class="story-links"><a href="https://www.kolejeslaskie.pl/liniowy-rozklad-jazdy-linie/?ksl_route=S5">Linia S5</a><a href="https://www.kolejeslaskie.pl/utrudnienia/utrudnienia-dlugoterminowe/linia/s5/">Zmiany na trasie</a><a href="https://www.google.com/maps/dir/?api=1&amp;travelmode=walking&amp;origin=Bielsko-Bia%C5%82a%20G%C5%82%C3%B3wna&amp;destination=Barlickiego%205%2F23%2C%20Bielsko-Bia%C5%82a%2C%20Polska&amp;destination_place_id=ChIJ-RfkM9-hFkcRoDQeFLxwpFc">Pieszo z dworca</a></div>
</details>`;

export const directions = (publicTransit=katowiceTrain) => `<div class="travel-notes">
${publicTransit}
<details><summary>Gdzie zaparkować przy gabinecie?</summary>
<p>Ulica Barlickiego jest w strefie płatnego parkowania. Sprawdź na mapie miasta, gdzie zostawić samochód, i zaplanuj krótki spacer do numeru 5. Jeśli to Twoja pierwsza wizyta, zapisz numer lokalu 23.</p>
<div class="story-links"><a href="https://mzd.bielsko.pl/obszar-strefy/">Mapa strefy i parkomatów</a><a href="/kontakt/#kontakt-dojazd">Kontakt i dojazd</a></div></details></div>`;
