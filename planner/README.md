# Living Planner 2027

A free 2027 planner that lives on your desktop. Drink a cup and the bottle fills. Pray and an arch lights up. Read a page and it turns. Your tasks sit on the wallpaper as sticky notes, and they get angry if you make them wait.

No account and no database. English and Egyptian Arabic.

![The three templates](../guides/planner-2027/three-templates.png)

## 1. Open it

- [Blossom lake](https://yousseffathy88.github.io/Youssef-Fathy-Guides/planner/#garden)
- [Nile lotus](https://yousseffathy88.github.io/Youssef-Fathy-Guides/planner/#nile)
- [Old Cairo](https://yousseffathy88.github.io/Youssef-Fathy-Guides/planner/#cairo)

## 2. Make it your wallpaper (Windows)

1. Install the free, open-source [Lively Wallpaper 2.2.1](https://github.com/lively-community/lively/releases/tag/v2.2.1.0) from GitHub: under **Assets**, download `lively_setup_x86_full_v2210.exe`. Not the Microsoft Store version: that one now asks for a subscription.
2. Put `wallpaper.html` alone in a new folder you will keep. Lively copies everything next to it.
3. In Lively press **+**, **Choose a file**, pick it, then **OK** and **OK**.
4. **Do not skip:** open **Settings**, **Wallpaper**, **Web browser**, turn on **Disk cache**, then quit and reopen Lively. Without it your habits go back to zero after every restart.

The first click after using another window only wakes the desktop. The next one counts.

**Sticky notes:** click **New task**, write, press Enter. If your keyboard does not reach the wallpaper, click the letters on the small keyboard that opens. Click a note when it is done and it flies away.

**My year:** the button at the top shows every day of 2027 as a square, for all habits or one of them, with your average, your longest run and your totals. Click a day to see it, or to add something you forgot.

## 3. Make your own

Copy the example in [PROMPT.md](PROMPT.md), change the scene, and paste it into Claude.

## Good to know

- Your data stays on your computer. The wallpaper and the browser page save separately, so use one of them. Save a copy every month: in the browser **Settings**, **Save a backup**; on the wallpaper **Settings**, **Copy a backup**, then paste it in Notepad and save the file. **Restore a backup** opens both.
- To change the code, edit `src` and run `node src/build.mjs`.
