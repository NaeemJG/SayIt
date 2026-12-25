# Where the stroke data comes from

The files here say how each letter is written: its strokes, in order, each
from its start to its end, on a square of 200 x 200. They are used by the
letter lessons (components/lesson/StrokePad.tsx).

## ja.json: Japanese (hiragana and katakana)

Made from **KanjiVG**, copyright (C) 2009-2023 Ujiie Ulrich Apel, released
under the Creative Commons Attribution-Share Alike 3.0 licence
(https://creativecommons.org/licenses/by-sa/3.0/). Source:
https://kanjivg.tagaini.net and https://github.com/KanjiVG/kanjivg

Changes made: the stroke paths were turned into lists of points, scaled to a
200 x 200 square and thinned out. ja.json is shared under the same licence
(CC BY-SA 3.0).

## zh.json: Chinese characters

Made from **Make Me a Hanzi** (https://github.com/skishore/makemeahanzi) as
packaged by **Hanzi Writer** (https://github.com/chanind/hanzi-writer-data).
The stroke data derives from the Arphic PL KaitiM GB and Arphic PL UKai
fonts, copyright (C) 1999 Arphic Technology Co., Ltd., and is released under
the Arphic Public License, a copy of which is in ARPHICPL.TXT beside this
file.

Changes made (2026-12-22): only the centre line of each stroke was kept,
scaled to a 200 x 200 square and thinned out. zh.json is shared under the
Arphic Public License.

## ko.json: Korean

Written by hand for this app: straight strokes and circles, in the standard
order taught in Korean schools.

## th.json, ar.json, hi.json: Thai, Arabic, Hindi

Traced for this app from the letters as printed, with the order and the
direction of the strokes set by hand from how the scripts are taught (Thai:
from the head loop, in one line; Arabic: right to left, body first, dots
last; Hindi: the body from left to right, the upright, the top line last).

Not yet checked by someone who grew up writing these scripts.
