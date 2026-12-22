import { EmptyDetail } from './EmptyDetail';

export { ItemDetail } from './ItemDetail';
export { ItemsPage } from './ItemsPage';
export { LootDetail } from './LootDetail';
export { LootPage } from './LootPage';

export const EmptyItem = () => <EmptyDetail kind="item" />;
export const EmptySource = () => <EmptyDetail kind="source" />;
