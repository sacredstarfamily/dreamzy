import {Link} from 'react-router-dom';
import EmptyState from '../components/EmptyState';
export default function ShopPage(){
    return <EmptyState icon="bag" title="Dreamzy shop" description="The shop is not open yet. In the meantime, explore your dreams."><Link to="/" className="btn btn-primary">Back to Dreamzy</Link></EmptyState>;
}
