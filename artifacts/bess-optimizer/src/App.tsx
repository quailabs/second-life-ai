import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
import SimulationsList from "@/pages/simulations-list";
import CreateSimulation from "@/pages/create-simulation";
import SimulationDetail from "@/pages/simulation-detail";
import ScenariosList from "@/pages/scenarios-list";
import ScenarioDetail from "@/pages/scenario-detail";
import SensitivityAnalysis from "@/pages/sensitivity-analysis";
import SecondLifeAssessment from "@/pages/second-life-assessment";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    }
  }
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/simulaciones" component={SimulationsList} />
      <Route path="/simulacion" component={CreateSimulation} />
      <Route path="/simulacion/:id" component={SimulationDetail} />
      <Route path="/sensibilidad" component={SensitivityAnalysis} />
      <Route path="/second-life" component={SecondLifeAssessment} />
      <Route path="/escenarios" component={ScenariosList} />
      <Route path="/escenarios/:id" component={ScenarioDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
