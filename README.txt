Put screenshots here (portrait, ~1080x2340 JPG):
hero.jpg, player.jpg, addons.jpg, browse.jpg

Extract frames from a screen recording with ffmpeg, e.g. one frame at 00:05:
ffmpeg -ss 00:00:05 -i recording.mp4 -frames:v 1 -q:v 2 player.jpg
