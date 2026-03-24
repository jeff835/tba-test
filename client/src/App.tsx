import { TooltipProvider } from "@/components/ui/tooltip";
import { ToastProvider } from "@/components/Toast";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppProvider } from "./contexts/AppContext";
import BackToTop from "./components/BackToTop";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ArtSupply from "./pages/ArtSupply";
import BrandShop from "./pages/BrandShop";
import Incubator from "./pages/Incubator";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Dashboard from "./pages/Dashboard";
import SearchPage from "./pages/SearchPage";
import Favorites from "./pages/Favorites";
import Artists from "./pages/Artists";
import ArtistProfile from "./pages/ArtistProfile";
function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/shop" component={Shop} />
      <Route path="/art-supply" component={ArtSupply} />
      <Route path="/brand" component={BrandShop} />
      <Route path="/incubator" component={Incubator} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/cart" component={Cart} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/search" component={SearchPage} />
      <Route path="/favorites" component={Favorites} />
      <Route path="/artists" component={Artists} />
      <Route path="/artist/:id" component={ArtistProfile} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AppProvider>
          <TooltipProvider>
          <ToastProvider>
          <Router />
          <BackToTop />
          </ToastProvider>
          </TooltipProvider>
        </AppProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
