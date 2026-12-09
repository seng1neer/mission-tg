# mission-tg — заметки Mission как Telegram Mini App

Копия сайта [mission](https://seng1neer.github.io/mission/), которая открывается внутри Telegram-бота @n_e_t_w_o_r_k_bot.

Где хранятся данные:
- **текст миссий** — в облаке Telegram-аккаунта пользователя (CloudStorage): не пропадает, доступен с любого устройства;
- **фото-отчёты** — на устройстве пользователя (DeviceStorage, до 5 МБ);
- вне Telegram — в браузере (localStorage).

Документация: https://core.telegram.org/bots/webapps
