#!/bin/bash

# Update all editor files to use new API

for file in src/components/admin/LifeAtLakshyaEditor.tsx \
            src/components/admin/GlimpseEditor.tsx \
            src/components/admin/PerksEditor.tsx \
            src/components/admin/WhatMakesDifferentEditor.tsx \
            src/components/admin/WhatsNewEditor.tsx \
            src/components/admin/HeroEditor.tsx \
            src/components/admin/ContactEditor.tsx \
            src/components/admin/FooterEditor.tsx \
            src/components/admin/SiteSettingsEditor.tsx; do

    if [ -f "$file" ]; then
        echo "Updating $file..."
        sed -i "s/from '..\/..\/lib\/supabase'/from '..\/..\/lib\/api'/g" "$file"
        sed -i "s/import { supabase }/import { api }/g" "$file"
    fi
done

echo "All editor files updated!"
