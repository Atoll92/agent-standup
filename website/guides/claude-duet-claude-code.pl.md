# Claude Duet i twoje sesje Claude Code
description: Co Claude Duet, agent Anthropic do pracy, robi z twoimi sesjami Claude Code, gdzie działa, ile kosztuje w zużyciu i jak zobaczyć każdą sesję na twoim komputerze, niezależnie od tego, kto ją uruchomił.

Claude Duet to proaktywny agent Anthropic do pracy, który od 10 grudnia 2026 nie jest już w research preview. Śledzi twoją pocztę i kalendarz, co rano wysyła ci podsumowanie, prowadzi listę zadań, którą dzieli z tobą, i może uruchamiać twoje sesje Claude Code i zadania Cowork albo wysyłać im wiadomości. Ta strona zbiera to, co własne strony Anthropic mówią o Duet i Claude Code, i jak zobaczyć na swoim komputerze, co te sesje robią.

## 1. Czym jest Claude Duet

- **Samodzielna aplikacja** na Maca, iOS, Androida i w przeglądarce (https://claude.ai/duet). Anthropic nazywa go „a proactive AI agent for work” (https://claude.com/product/claude-duet).
- **Działa w chmurze.** Duet ma własną maszynę wirtualną z własną przeglądarką, więc pracuje dalej, gdy twój laptop jest zamknięty. Na Macu może też używać aplikacji i czytać foldery, na które mu pozwolisz (https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **Jedna ciągła rozmowa i karta Tasks:** dajesz mu cele tak, jak dałbyś je członkowi zespołu, a karta Tasks pokazuje, nad czym pracuje (https://claude.com/resources/articles/claude-duet-waitlist-lifted).
- **Pyta przed ryzykownymi działaniami,** takimi jak płatności i usuwanie, z kartą, która pokazuje jego rekomendację. Dla reszty możesz ustawić stałe reguły.
- **Kto może z niego korzystać:** plany Pro, Max, Ultra i Team, w 153 krajach. Dla planów Team zostanie włączony 17 grudnia 2026. Nie jest jeszcze dostępny w EOG, Wielkiej Brytanii ani Szwajcarii. Enterprise jest w prywatnej becie.

## 2. Co robi z Claude Code

- **Może uruchomić sesję Claude Code albo projekt** z aplikacji i wysyłać wiadomości do twoich istniejących sesji, projektów i zadań Cowork (nie może wysyłać wiadomości do klasycznych projektów).
- **Pyta, zanim wyśle wiadomość do sesji,** chyba że zdecydujesz się zawsze na to pozwalać. Od grudniowej aktualizacji może wysyłać wiadomości do twoich sesji Claude Code bez karty zgody za każdym razem, a Auto mode sprawdza każdą wiadomość.
- **Ty wybierasz, co widzi:** Settings > General w przeglądarce, Settings na telefonie, Settings > Connections > Other Claude apps na Macu. Możesz wybrać, które projekty widzi. W planie Team właściciele decydują, czy Duet może pracować z czatami, projektami, sesjami Claude Code i zadaniami Cowork każdej osoby.
- **W przypadku sesji na twoim komputerze** może najpierw poprosić cię o ograniczenie czatu do twoich zaufanych urządzeń.

Strony Anthropic nie mówią, czy sesja uruchomiona przez Duet działa na twoim komputerze czy w chmurze, ani jak Duet znajduje twoje istniejące sesje. Sprawdź w aplikacji, który rodzaj dostajesz.

## 3. Pilnuj zużycia

Praca Duet korzysta z tych samych limitów co Claude i Claude Code. Jego praca w tle (poranne podsumowanie i okresowe sprawdzanie) liczy się do twojego limitu tygodniowego, ale nie do limitu 5-godzinnego, i wstrzymuje się, gdy dojdziesz do tego limitu. Każda sesja Claude Code, którą uruchamia albo którą zajmuje pracą, zużywa twój plan tak samo jak sesja uruchomiona przez ciebie.

## 4. Co Duet ci pokazuje, a czego nie

Duet informuje cię w swoim głównym wątku, gdy zadanie jest skończone albo wymaga decyzji, a ty możesz oglądać jego przeglądarkę i przejąć sterowanie. Sprawdza twoje konta co kilka godzin, więc może nie zauważyć od razu czegoś pilnego. Czego nie pokazuje, to tego, co dzieje się w środku każdej sesji Claude Code: jakie polecenie działa, który sub-agent utknął, która sesja od dwudziestu minut czeka na zgodę.

## 5. Zobacz każdą sesję Claude Code na swoim komputerze, niezależnie od tego, kto ją uruchomił

Agent Standup pokazuje każdą sesję Claude Code na twoim komputerze jako spotkanie zespołu na żywo: te, które uruchomiłeś w terminalu, w VS Code lub w aplikacji desktopowej, i te, które Duet uruchomił albo do których napisał, o ile działają na tym komputerze. Czyta pliki sesji, które Claude Code już zapisuje, więc nie ma znaczenia, kto wydał polecenie.

![Agent Standup: agenci jednej sesji pracują, czekają na siebie nawzajem, skończyli](../media/hero.jpg)

- **Tablica wszystkich sesji,** posortowanych według tego, co najpierw cię potrzebuje: potrzebuje cię, twoja kolej, pracuje, czeka na sub-agentów, bezczynna.
- **„Potrzebuje cię”, razem z pytaniem.** Sesja czekająca na zgodę lub odpowiedź jest oznaczona, z tym, o co prosi, i od jak dawna.
- **Sub-agenci** pojawiają się jako osobne postacie obok swojego lidera, a udostępniony ekran pokazuje polecenia z ich wynikiem i edytowane pliki.
- **Limity twojego planu na górze:** ile z okna 5-godzinnego i tygodniowego już zużyłeś, łącznie z pracą Duet, odczytane z plików, które już są na twoim komputerze.
- **Zadania Cowork** na twoim Macu pojawiają się na tej samej tablicy, podobnie jak sesje Codex i Mistral Vibe.
- **Bez konfiguracji, zero tokenów.** Nic nie opuszcza twojego komputera.

Agent Standup nie widzi tego, co działa w chmurze: własnej maszyny wirtualnej Duet, jego pracy z pocztą i w przeglądarce ani sesji Claude Code w wersji webowej.

## Wypróbuj

- **W VS Code lub Cursor:** wyszukaj „Agent Standup” w widoku Extensions, a potem otwórz rozmowę z paska aktywności.
- **W terminalu, bez instalowania czegokolwiek** (Node 18 lub nowszy): `npx @double_geste/agent-standup@latest --open`.
- **Jako aplikacja desktopowa** na macOS, Windows i Linux, z https://agent-standup.com

## Pytania

**Czy Claude Duet to tryb programowania w parach dla Claude Code?** Nie. To osobna aplikacja, agent do pracy obejmujący twoją pocztę, kalendarz i aplikacje Claude. Może uruchamiać sesje Claude Code i wysyłać im wiadomości, ale nie jest nowym sposobem programowania z dwoma agentami.

**Czy Agent Standup potrzebuje czegoś od Duet?** Nie. Nie łączy się ani z Duet, ani z twoim kontem Claude. Czyta pliki sesji Claude Code na twoim komputerze, niezależnie od tego, kto uruchomił sesję.

**Czy sesje Duet będą w rozmowie oznaczone jako sesje Duet?** Jeszcze nie: wyświetlają się jak każda inna sesja. Zajmiemy się ich rozróżnianiem, gdy tylko zobaczymy jedną z nich na prawdziwym komputerze.
