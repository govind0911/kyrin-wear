import {type CatalogueSection} from '@/lib/catalogue-navigation';
import {CategoryTabs} from './category-tabs';

export function CatalogueSections({active}:{active:CatalogueSection}){
 return <CategoryTabs active={active}/>;
}
