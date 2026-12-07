"""Visual style sheets. Add a new style = add a new dict entry (Step 3 in the skill)."""

STYLES = {
    # "What happens if..." science / body explainers
    "deep_dive": {
        "bg_top": (8, 14, 38), "bg_bottom": (18, 40, 84),
        "fg": (235, 245, 255), "accent": (0, 220, 255), "accent2": (255, 90, 120),
        "line": 10, "grid": True, "grain": 0.0, "paper": False, "scanlines": False,
        "font": "black", "caption_fg": (255, 255, 255), "caption_hl": (0, 220, 255),
        "caption_stroke": (0, 0, 0),
    },
    # Unsolved mysteries / true crime
    "night_file": {
        "bg_top": (6, 6, 8), "bg_bottom": (24, 18, 20),
        "fg": (225, 220, 210), "accent": (220, 30, 40), "accent2": (240, 200, 80),
        "line": 8, "grid": False, "grain": 0.10, "paper": False, "scanlines": False,
        "flicker": True, "stamp": "CASE FILE",
        "mascot": {"shirt": (176, 141, 87), "hair": (28, 22, 18), "pants": (58, 48, 36)},  # explorer jacket
        "font": "black", "caption_fg": (240, 236, 228), "caption_hl": (240, 200, 80),
        "caption_stroke": (0, 0, 0),
    },
    # Flat 2D x-ray / anatomy
    "inside_out": {
        "bg_top": (4, 24, 48), "bg_bottom": (6, 50, 90),
        "fg": (210, 240, 255), "accent": (120, 255, 220), "accent2": (255, 120, 90),
        "line": 9, "grid": True, "grain": 0.03, "paper": False, "scanlines": True,
        "font": "black", "caption_fg": (255, 255, 255), "caption_hl": (120, 255, 220),
        "caption_stroke": (0, 20, 40),
    },
    # Stick-figure survival stories
    "stick_story": {
        "bg_top": (250, 248, 240), "bg_bottom": (238, 234, 222),
        "fg": (20, 20, 20), "accent": (230, 60, 50), "accent2": (40, 110, 230),
        "line": 14, "grid": False, "grain": 0.02, "paper": True, "scanlines": False,
        "font": "black", "caption_fg": (20, 20, 20), "caption_hl": (230, 60, 50),
        "caption_stroke": (255, 255, 255),
    },
    # History with cut-paper and maps
    "paper_atlas": {
        "bg_top": (236, 222, 190), "bg_bottom": (214, 196, 158),
        "fg": (60, 40, 25), "accent": (30, 120, 120), "accent2": (190, 70, 40),
        "line": 10, "grid": False, "grain": 0.06, "paper": True, "scanlines": False,
        "font": "black", "caption_fg": (255, 250, 240), "caption_hl": (250, 210, 120),
        "caption_stroke": (50, 30, 15),
    },
    # Cursed places and lost history at night (The Unknown & Unsolved World): night map, lantern amber
    "dark_atlas": {
        "bg_top": (6, 12, 14), "bg_bottom": (16, 34, 36),
        "fg": (232, 222, 196), "accent": (245, 176, 60), "accent2": (210, 52, 46),
        "line": 9, "grid": True, "grain": 0.08, "paper": False, "scanlines": False,
        "flicker": True,
        "mascot": {"shirt": (176, 141, 87), "hair": (28, 22, 18), "pants": (58, 48, 36)},  # explorer jacket
        "font": "black", "caption_fg": (246, 240, 226), "caption_hl": (245, 176, 60),
        "caption_stroke": (0, 0, 0),
    },
}

DEFAULT_STYLE = "deep_dive"
