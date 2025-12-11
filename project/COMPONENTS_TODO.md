# Components Migration TODO

The following admin editor components have had their imports updated from Supabase to the new API client, but still need their internal logic updated. They are currently using `api` but calling non-existent Supabase methods.

## Files Needing Logic Updates

### 1. LifeAtLakshyaEditor.tsx
**Current Issue:** Uses `supabase.from('cms_life_at_lakshya')` and `supabase.from('cms_life_images')`
**Fix Needed:**
```typescript
// Replace:
const { data } = await supabase.from('cms_life_images').select('*')

// With:
const data = await api.cms.getLifeAtLakshya()
```

### 2. GlimpseEditor.tsx
**Current Issue:** Uses `supabase.from('cms_glimpse_items')`
**Fix Needed:**
```typescript
// Replace:
await supabase.from('cms_glimpse_items').select('*')

// With:
await api.cms.getGlimpse()
```

### 3. PerksEditor.tsx
**Current Issue:** Uses `supabase.from('cms_perks')`
**Fix Needed:**
```typescript
// Replace all supabase.from('cms_perks') calls with:
api.cms.getPerks()
api.cms.createPerk(data)
api.cms.updatePerk(id, data)
api.cms.deletePerk(id)

// Update field names:
perk_title -> title
perk_description -> description
```

### 4. WhatMakesDifferentEditor.tsx
**Current Issue:** Uses `supabase.from('cms_what_makes_different')`
**Fix Needed:**
```typescript
// Replace with:
api.cms.getWhatMakesDifferent()
api.cms.createWhatMakesDifferent(data)
api.cms.updateWhatMakesDifferent(id, data)
api.cms.deleteWhatMakesDifferent(id)
```

### 5. WhatsNewEditor.tsx
**Current Issue:** Uses `supabase.from('cms_news')`
**Fix Needed:**
```typescript
// Replace with:
api.cms.getNews()
api.cms.createNews(data)
api.cms.updateNews(id, data)
api.cms.deleteNews(id)
```

### 6. HeroEditor.tsx
**Current Issue:** Uses `supabase.from('cms_hero')`
**Fix Needed:**
```typescript
// Replace:
await supabase.from('cms_hero').select('*').maybeSingle()

// With:
await api.cms.getHero()

// For update:
await api.cms.updateHero(data)
```

### 7. ContactEditor.tsx
**Current Issue:** Uses `supabase.from('cms_contact')`
**Fix Needed:**
```typescript
// This might not need CMS storage if contact info is static
// Or create endpoints:
api.cms.getContactSubmissions() // Already exists
// Add settings endpoint if needed
```

### 8. FooterEditor.tsx
**Current Issue:** Uses `supabase.from('cms_footer')`
**Fix Needed:**
```typescript
// Similar to HeroEditor - needs get/update endpoints
// May not need separate storage, could be in site settings
```

### 9. SiteSettingsEditor.tsx
**Current Issue:** Uses `supabase.from('cms_settings')`
**Fix Needed:**
```typescript
// Needs site settings endpoints if you want to store logo, colors, etc.
// Or can be handled via environment variables/config files
```

## Quick Fix Pattern

For each editor, follow this pattern:

1. **Load Data:**
```typescript
const loadItems = async () => {
  try {
    const data = await api.cms.getXXX(); // Use appropriate API method
    setItems(data);
  } catch (error) {
    console.error('Failed to load:', error);
  }
};
```

2. **Create:**
```typescript
const handleAdd = async () => {
  try {
    const data = await api.cms.createXXX({
      title: 'New Item',
      description: '',
      // ... other fields
    });
    setItems([...items, data]);
  } catch (error) {
    console.error('Failed to create:', error);
  }
};
```

3. **Update:**
```typescript
const handleUpdate = async (id: number, updates: any) => {
  try {
    const item = items.find(i => i.id === id);
    await api.cms.updateXXX(id, { ...item, ...updates });
    setItems(items.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  } catch (error) {
    console.error('Failed to update:', error);
  }
};
```

4. **Delete:**
```typescript
const handleDelete = async (id: number) => {
  try {
    await api.cms.deleteXXX(id);
    setItems(items.filter((item) => item.id !== id));
  } catch (error) {
    console.error('Failed to delete:', error);
  }
};
```

## Components Already Fixed ✅

-  ✅ CoreValuesEditor.tsx
- ✅ JobsEditor.tsx
- ✅ LeadersEditor.tsx
- ✅ ImageUpload.tsx
- ✅ AuthContext.tsx
- ✅ JobsSection.tsx (public)
- ✅ PerksAndBenefits.tsx (public)

## Database Field Name Mappings

When migrating, watch for field name differences:

| Old Supabase Field | New API Field |
|-------------------|---------------|
| `value_title` | `title` |
| `value_description` | `description` |
| `perk_title` | `title` |
| `perk_description` | `description` |
| `image_url` | `image` |
| `position` | `title` (for leaders) |
| `card_title` | `title` |
| `card_description` | `description` |

## Temporary Workaround

To prevent crashes, you can temporarily comment out the problematic components in the admin dashboard until they're properly migrated.

In `/src/pages/AdminDashboard.tsx`, comment out the sections that use broken editors.
