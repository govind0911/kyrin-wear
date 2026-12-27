# Migration report

The allowlisted extraction preserves five product images and the hero JPEG. The catalogue import preserves legacy IDs, descriptions, specifications, categories and INR prices. It creates default variants with zero stock and unpublished products. Review size variants and inventory before publication.

The import uses conflict handling so reruns preserve existing rows. The old GitHub persistence, configuration, admin password and customer orders are excluded. The original archive remains untouched. The referenced hero video was absent.
