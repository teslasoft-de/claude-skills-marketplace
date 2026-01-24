# Widget Development

Guide for creating new admin widgets in the WebStatic Dock-Spawn interface.

## Creating a New Widget

### 1. ViewModel

Create in `js/app/ViewModel/SiteManager/`:

```typescript
import {WidgetContainer} from './../../Common/WidgetContainer';

export class MyWidget extends WidgetContainer
{
    constructor(dockManager: WidgetHost, elementID?: string, ...)
    {
        super(elementID || 'my_widget', dockManager,
            title || 'My Widget',
            icon || 'fa fa-icon',
            className || 'my-widget',
            true); // isDefault
    }

    public Dock(): void
    {
        this.Initialize();
        this.dockRight();
        super.Dock();
    }
}
```

### 2. View

Create in `js/app/View/SiteManager/MyWidget.html`:

```html
<div class="my-widget-container">
    <!-- Widget content with Knockout bindings -->
    <div data-bind="text: title"></div>
</div>
```

### 3. Register

In `SiteManager.ts`:

```typescript
this.CreateWidget(MyWidget);
```

---

## WidgetContainer Base Class

Key methods available:
- `Initialize()` - Set up the widget
- `Dock()` - Add to dock manager
- `dockLeft()` / `dockRight()` / `dockTop()` / `dockBottom()` - Positioning
- `undock()` - Remove from dock

Key properties:
- `elementID` - DOM element identifier
- `title` - Widget title
- `icon` - FontAwesome icon class
- `className` - CSS class for styling
- `isDefault` - Whether widget shows by default

---

## Troubleshooting

### Widget Not Docking
- Verify `elementID` matches HTML `id` attribute
- Check that WidgetHost is properly initialized
- Ensure widget is registered in SiteManager

### View Not Loading
- Check RequireJS paths in `main.ts`
- Verify view file exists at expected path
- Check browser console for 404 errors

### Events Not Firing
- Use MulticastDelegate pattern for custom events
- Check that event handlers are properly bound
- Verify Knockout bindings are correct