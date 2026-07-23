def score_file(path: str):
    path = path.lower()

    score = 0

    # entry points (VERY important)
    if "app" in path or "main" in path or "index" in path:
        score += 3

    # frontend UI
    if "component" in path or "pages" in path:
        score += 2

    # backend routes/services
    if "route" in path or "service" in path:
        score += 2

    # utilities (less important)
    if "util" in path or "helper" in path:
        score += 1

    # configs (least important)
    if "config" in path:
        score -= 2

    return score