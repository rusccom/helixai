import { Routes, Route } from 'react-router-dom';
import { DashboardPage } from '@features/dashboard/DashboardPage';
import { AnalysisPage } from '@features/analysis/AnalysisPage';
import { ReportsPage } from '@features/reports/ReportsPage';
import { ResultsPage } from '@features/results/ResultsPage';
import { VisualizationPage } from '@features/visualization/VisualizationPage';
import { ProteinPage } from '@features/visualization/ProteinPage';
import { Layout } from '@shared/Layout';

export function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/analysis" element={<AnalysisPage />} />
                <Route path="/results/:projectId" element={<ResultsPage />} />
                <Route path="/visualization" element={<VisualizationPage />} />
                <Route path="/protein" element={<ProteinPage />} />
                <Route path="/reports" element={<ReportsPage />} />
            </Route>
        </Routes>
    );
}
