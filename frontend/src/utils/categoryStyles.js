import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import SubscriptionsOutlinedIcon from '@mui/icons-material/SubscriptionsOutlined';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import TheaterComedyOutlinedIcon from '@mui/icons-material/TheaterComedyOutlined';
import FlightTakeoffOutlinedIcon from '@mui/icons-material/FlightTakeoffOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import { CATEGORY_COLORS } from '../theme';

const ICONS = {
  'Food & Drink': RestaurantOutlinedIcon,
  Transport: DirectionsCarOutlinedIcon,
  Housing: HomeOutlinedIcon,
  Subscriptions: SubscriptionsOutlinedIcon,
  Health: FavoriteBorderOutlinedIcon,
  Shopping: ShoppingBagOutlinedIcon,
  Entertainment: TheaterComedyOutlinedIcon,
  Travel: FlightTakeoffOutlinedIcon,
  Other: CategoryOutlinedIcon,
};

export function categoryColor(category) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;
}

export function CategoryIcon({ category, ...props }) {
  const Icon = ICONS[category] || CategoryOutlinedIcon;
  return <Icon {...props} />;
}
