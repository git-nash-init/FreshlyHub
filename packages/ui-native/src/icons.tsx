// Icons are imported one file at a time so the bundle only carries what the apps use.
// To use a new Phosphor icon, add one import and one registry line here.
import type { IconProps as PhosphorProps, IconWeight } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { ArrowClockwise } from 'phosphor-react-native/src/icons/ArrowClockwise';
import { ArrowLeft } from 'phosphor-react-native/src/icons/ArrowLeft';
import { ArrowRight } from 'phosphor-react-native/src/icons/ArrowRight';
import { ArrowsLeftRight } from 'phosphor-react-native/src/icons/ArrowsLeftRight';
import { Bank } from 'phosphor-react-native/src/icons/Bank';
import { Basket } from 'phosphor-react-native/src/icons/Basket';
import { Bell } from 'phosphor-react-native/src/icons/Bell';
import { BellRinging } from 'phosphor-react-native/src/icons/BellRinging';
import { Briefcase } from 'phosphor-react-native/src/icons/Briefcase';
import { CalendarBlank } from 'phosphor-react-native/src/icons/CalendarBlank';
import { Camera } from 'phosphor-react-native/src/icons/Camera';
import { CaretDown } from 'phosphor-react-native/src/icons/CaretDown';
import { CaretLeft } from 'phosphor-react-native/src/icons/CaretLeft';
import { CaretRight } from 'phosphor-react-native/src/icons/CaretRight';
import { CaretUp } from 'phosphor-react-native/src/icons/CaretUp';
import { Carrot } from 'phosphor-react-native/src/icons/Carrot';
import { ChartBar } from 'phosphor-react-native/src/icons/ChartBar';
import { ChatCircleDots } from 'phosphor-react-native/src/icons/ChatCircleDots';
import { Check } from 'phosphor-react-native/src/icons/Check';
import { CheckCircle } from 'phosphor-react-native/src/icons/CheckCircle';
import { Cheese } from 'phosphor-react-native/src/icons/Cheese';
import { Clock } from 'phosphor-react-native/src/icons/Clock';
import { ClockCounterClockwise } from 'phosphor-react-native/src/icons/ClockCounterClockwise';
import { Coffee } from 'phosphor-react-native/src/icons/Coffee';
import { Coins } from 'phosphor-react-native/src/icons/Coins';
import { Cookie } from 'phosphor-react-native/src/icons/Cookie';
import { Copy } from 'phosphor-react-native/src/icons/Copy';
import { CreditCard } from 'phosphor-react-native/src/icons/CreditCard';
import { Crosshair } from 'phosphor-react-native/src/icons/Crosshair';
import { CurrencyInr } from 'phosphor-react-native/src/icons/CurrencyInr';
import { DeviceMobile } from 'phosphor-react-native/src/icons/DeviceMobile';
import { DotsThree } from 'phosphor-react-native/src/icons/DotsThree';
import { DownloadSimple } from 'phosphor-react-native/src/icons/DownloadSimple';
import { Egg } from 'phosphor-react-native/src/icons/Egg';
import { Envelope } from 'phosphor-react-native/src/icons/Envelope';
import { Eye } from 'phosphor-react-native/src/icons/Eye';
import { FileText } from 'phosphor-react-native/src/icons/FileText';
import { Fish } from 'phosphor-react-native/src/icons/Fish';
import { Funnel } from 'phosphor-react-native/src/icons/Funnel';
import { Gear } from 'phosphor-react-native/src/icons/Gear';
import { Gift } from 'phosphor-react-native/src/icons/Gift';
import { Globe } from 'phosphor-react-native/src/icons/Globe';
import { Grains } from 'phosphor-react-native/src/icons/Grains';
import { Headset } from 'phosphor-react-native/src/icons/Headset';
import { Heart } from 'phosphor-react-native/src/icons/Heart';
import { House } from 'phosphor-react-native/src/icons/House';
import { IdentificationCard } from 'phosphor-react-native/src/icons/IdentificationCard';
import { Image as ImageIcon } from 'phosphor-react-native/src/icons/Image';
import { Info } from 'phosphor-react-native/src/icons/Info';
import { Leaf } from 'phosphor-react-native/src/icons/Leaf';
import { Lightning } from 'phosphor-react-native/src/icons/Lightning';
import { ListBullets } from 'phosphor-react-native/src/icons/ListBullets';
import { Lock } from 'phosphor-react-native/src/icons/Lock';
import { MagnifyingGlass } from 'phosphor-react-native/src/icons/MagnifyingGlass';
import { MapPin } from 'phosphor-react-native/src/icons/MapPin';
import { MapTrifold } from 'phosphor-react-native/src/icons/MapTrifold';
import { Minus } from 'phosphor-react-native/src/icons/Minus';
import { Money } from 'phosphor-react-native/src/icons/Money';
import { Moon } from 'phosphor-react-native/src/icons/Moon';
import { Moped } from 'phosphor-react-native/src/icons/Moped';
import { NavigationArrow } from 'phosphor-react-native/src/icons/NavigationArrow';
import { NotePencil } from 'phosphor-react-native/src/icons/NotePencil';
import { Package } from 'phosphor-react-native/src/icons/Package';
import { PaperPlaneRight } from 'phosphor-react-native/src/icons/PaperPlaneRight';
import { PencilSimple } from 'phosphor-react-native/src/icons/PencilSimple';
import { Pepper } from 'phosphor-react-native/src/icons/Pepper';
import { Phone } from 'phosphor-react-native/src/icons/Phone';
import { Plus } from 'phosphor-react-native/src/icons/Plus';
import { Power } from 'phosphor-react-native/src/icons/Power';
import { Question } from 'phosphor-react-native/src/icons/Question';
import { Receipt } from 'phosphor-react-native/src/icons/Receipt';
import { Scales } from 'phosphor-react-native/src/icons/Scales';
import { SealPercent } from 'phosphor-react-native/src/icons/SealPercent';
import { ShareNetwork } from 'phosphor-react-native/src/icons/ShareNetwork';
import { ShieldCheck } from 'phosphor-react-native/src/icons/ShieldCheck';
import { ShoppingBag } from 'phosphor-react-native/src/icons/ShoppingBag';
import { SignOut } from 'phosphor-react-native/src/icons/SignOut';
import { Siren } from 'phosphor-react-native/src/icons/Siren';
import { SlidersHorizontal } from 'phosphor-react-native/src/icons/SlidersHorizontal';
import { SprayBottle } from 'phosphor-react-native/src/icons/SprayBottle';
import { SquaresFour } from 'phosphor-react-native/src/icons/SquaresFour';
import { Star } from 'phosphor-react-native/src/icons/Star';
import { Storefront } from 'phosphor-react-native/src/icons/Storefront';
import { Sun } from 'phosphor-react-native/src/icons/Sun';
import { Tag } from 'phosphor-react-native/src/icons/Tag';
import { Ticket } from 'phosphor-react-native/src/icons/Ticket';
import { Timer } from 'phosphor-react-native/src/icons/Timer';
import { Translate } from 'phosphor-react-native/src/icons/Translate';
import { Trash } from 'phosphor-react-native/src/icons/Trash';
import { TrendUp } from 'phosphor-react-native/src/icons/TrendUp';
import { User } from 'phosphor-react-native/src/icons/User';
import { UserCircle } from 'phosphor-react-native/src/icons/UserCircle';
import { Users } from 'phosphor-react-native/src/icons/Users';
import { Wallet } from 'phosphor-react-native/src/icons/Wallet';
import { Warning } from 'phosphor-react-native/src/icons/Warning';
import { WarningCircle } from 'phosphor-react-native/src/icons/WarningCircle';
import { WifiSlash } from 'phosphor-react-native/src/icons/WifiSlash';
import { X } from 'phosphor-react-native/src/icons/X';
import { XCircle } from 'phosphor-react-native/src/icons/XCircle';
import { GoogleLogo } from 'phosphor-react-native/src/icons/GoogleLogo';
import { AppleLogo } from 'phosphor-react-native/src/icons/AppleLogo';
import { Bicycle } from 'phosphor-react-native/src/icons/Bicycle';
import { Motorcycle } from 'phosphor-react-native/src/icons/Motorcycle';
import { Path } from 'phosphor-react-native/src/icons/Path';
import { Flag } from 'phosphor-react-native/src/icons/Flag';
import { HandCoins } from 'phosphor-react-native/src/icons/HandCoins';
import { Percent } from 'phosphor-react-native/src/icons/Percent';
import { ArrowUpRight } from 'phosphor-react-native/src/icons/ArrowUpRight';
import { ArrowDownLeft } from 'phosphor-react-native/src/icons/ArrowDownLeft';
import { QrCode } from 'phosphor-react-native/src/icons/QrCode';
import { ThumbsUp } from 'phosphor-react-native/src/icons/ThumbsUp';
import { Truck } from 'phosphor-react-native/src/icons/Truck';
import { Article } from 'phosphor-react-native/src/icons/Article';
import { WhatsappLogo } from 'phosphor-react-native/src/icons/WhatsappLogo';
import { List } from 'phosphor-react-native/src/icons/List';
import { UploadSimple } from 'phosphor-react-native/src/icons/UploadSimple';
import { Prohibit } from 'phosphor-react-native/src/icons/Prohibit';
import { PlusCircle } from 'phosphor-react-native/src/icons/PlusCircle';
import { Car } from 'phosphor-react-native/src/icons/Car';
import { FirstAid } from 'phosphor-react-native/src/icons/FirstAid';
import { PhoneCall } from 'phosphor-react-native/src/icons/PhoneCall';
import { ChatText } from 'phosphor-react-native/src/icons/ChatText';
import { Smiley } from 'phosphor-react-native/src/icons/Smiley';
import { SmileySad } from 'phosphor-react-native/src/icons/SmileySad';
import { Compass } from 'phosphor-react-native/src/icons/Compass';
import { Buildings } from 'phosphor-react-native/src/icons/Buildings';
import { HouseLine } from 'phosphor-react-native/src/icons/HouseLine';
import { Hourglass } from 'phosphor-react-native/src/icons/Hourglass';
import { BellSlash } from 'phosphor-react-native/src/icons/BellSlash';
import { ArrowsClockwise } from 'phosphor-react-native/src/icons/ArrowsClockwise';
import { LockKey } from 'phosphor-react-native/src/icons/LockKey';
import { PauseCircle } from 'phosphor-react-native/src/icons/PauseCircle';
import { CircleNotch } from 'phosphor-react-native/src/icons/CircleNotch';
import { Calendar } from 'phosphor-react-native/src/icons/Calendar';
import { Target } from 'phosphor-react-native/src/icons/Target';
import { Signpost } from 'phosphor-react-native/src/icons/Signpost';
import { Notebook } from 'phosphor-react-native/src/icons/Notebook';
import { CheckSquare } from 'phosphor-react-native/src/icons/CheckSquare';
import { Square } from 'phosphor-react-native/src/icons/Square';
import { Circle } from 'phosphor-react-native/src/icons/Circle';
import { Checks } from 'phosphor-react-native/src/icons/Checks';
import { SortAscending } from 'phosphor-react-native/src/icons/SortAscending';
import { Fire } from 'phosphor-react-native/src/icons/Fire';
import { Drop } from 'phosphor-react-native/src/icons/Drop';
import { Plant } from 'phosphor-react-native/src/icons/Plant';
import { CloudRain } from 'phosphor-react-native/src/icons/CloudRain';
import { BookOpen } from 'phosphor-react-native/src/icons/BookOpen';
import { Megaphone } from 'phosphor-react-native/src/icons/Megaphone';
import { MinusCircle } from 'phosphor-react-native/src/icons/MinusCircle';
import { Share } from 'phosphor-react-native/src/icons/Share';
import { Backspace } from 'phosphor-react-native/src/icons/Backspace';
import { Keyboard } from 'phosphor-react-native/src/icons/Keyboard';
import { Export } from 'phosphor-react-native/src/icons/Export';
import { Printer } from 'phosphor-react-native/src/icons/Printer';
import { Bag } from 'phosphor-react-native/src/icons/Bag';
import { Barcode } from 'phosphor-react-native/src/icons/Barcode';
import { Crown } from 'phosphor-react-native/src/icons/Crown';
import { Medal } from 'phosphor-react-native/src/icons/Medal';
import { Trophy } from 'phosphor-react-native/src/icons/Trophy';
import { Handshake } from 'phosphor-react-native/src/icons/Handshake';
import { Lifebuoy } from 'phosphor-react-native/src/icons/Lifebuoy';
import { Swap } from 'phosphor-react-native/src/icons/Swap';
import { Pulse } from 'phosphor-react-native/src/icons/Pulse';
import { ArrowDown } from 'phosphor-react-native/src/icons/ArrowDown';
import { ArrowUp } from 'phosphor-react-native/src/icons/ArrowUp';
import { useTheme } from './theme';

const registry = {
  ArrowClockwise, ArrowLeft, ArrowRight, ArrowsLeftRight, Bank, Basket, Bell, BellRinging, Briefcase, CalendarBlank, Camera,
  CaretDown, CaretLeft, CaretRight, CaretUp, Carrot, ChartBar, ChatCircleDots, Check, CheckCircle, Cheese, Clock,
  ClockCounterClockwise, Coffee, Coins, Cookie, Copy, CreditCard, Crosshair, CurrencyInr, DeviceMobile, DotsThree,
  DownloadSimple, Egg, Envelope, Eye, FileText, Fish, Funnel, Gear, Gift, Globe, Grains, Headset, Heart, House,
  IdentificationCard, Image: ImageIcon, Info, Leaf, Lightning, ListBullets, Lock, MagnifyingGlass, MapPin, MapTrifold, Minus,
  Money, Moon, Moped, NavigationArrow, NotePencil, Package, PaperPlaneRight, PencilSimple, Pepper, Phone, Plus, Power,
  Question, Receipt, Scales, SealPercent, ShareNetwork, ShieldCheck, ShoppingBag, SignOut, Siren, SlidersHorizontal,
  SprayBottle, SquaresFour, Star, Storefront, Sun, Tag, Ticket, Timer, Translate, Trash, TrendUp, User, UserCircle, Users,
  Wallet, Warning, WarningCircle, WifiSlash, X, XCircle,
  GoogleLogo, AppleLogo, Bicycle, Motorcycle, Path, Flag, HandCoins, Percent, ArrowUpRight, ArrowDownLeft, QrCode, ThumbsUp, Truck, Article, WhatsappLogo, List, UploadSimple, Prohibit, PlusCircle, Car, FirstAid, PhoneCall, ChatText, Smiley, SmileySad, Compass, Buildings, HouseLine, Hourglass, BellSlash, ArrowsClockwise, LockKey, PauseCircle, CircleNotch, Calendar, Target, Signpost, Notebook, CheckSquare, Square, Circle, Checks, SortAscending, Fire, Drop, Plant, CloudRain, BookOpen, Megaphone, MinusCircle, Share, Backspace, Keyboard, Export, Printer, Bag, Barcode, Crown, Medal, Trophy, Handshake, Lifebuoy, Swap, Pulse, ArrowDown, ArrowUp,
} satisfies Record<string, ComponentType<PhosphorProps>>;

type BuiltInIcon = keyof typeof registry;
/** Built-in names autocomplete; names added with registerIcons() are accepted too. */
export type IconName = BuiltInIcon | (string & {});

const icons: Record<string, ComponentType<PhosphorProps>> = { ...registry };

/**
 * Adds icons the shared set does not carry. Call once at app start (see the app's src/icons.ts):
 *   import { Tent } from 'phosphor-react-native/src/icons/Tent';
 *   registerIcons({ Tent });
 */
export function registerIcons(extra: Record<string, ComponentType<PhosphorProps>>) {
  Object.assign(icons, extra);
}
export const hasIcon = (name: string): boolean => name in icons;

export interface IconProps {
  /** A Phosphor icon name. Unknown names fall back to a neutral icon. */
  name: IconName;
  size?: number;
  color?: string;
  weight?: IconWeight;
}

export function Icon({ name, size = 22, color, weight = 'regular' }: IconProps) {
  const { colors } = useTheme();
  const Component = icons[name] ?? icons.Package;
  return <Component size={size} color={color ?? colors.ink} weight={weight} />;
}
