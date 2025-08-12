import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle, Globe, Info } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface ScanResult {
  wcag21: {
    violations: Array<{
      id: string;
      description: string;
      impact: string;
      nodes: Array<{ target: string[]; html: string; failureSummary?: string }>;
    }>;
  };
  wcag22: {
    violations: Array<{
      id: string;
      description: string;
      impact: string;
      nodes: Array<{ target: string[]; html: string; failureSummary?: string }>;
    }>;
  };
  newIssues: Array<{
    id: string;
    description: string;
    impact: string;
    help: string;
    helpUrl: string;
    nodes: Array<{ target: string[]; html: string; failureSummary?: string }>;
  }>;
  scannedUrl: string;
  scanTimestamp: string;
  demoMode?: boolean;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const scanMutation = useMutation({
    mutationFn: async (urlToScan: string) => {
      const response = await fetch(`/api/scan`, {
        method: "POST",
        body: JSON.stringify({ url: urlToScan }),
        headers: { "Content-Type": "application/json" },
      });
      
      if (!response.ok) {
        throw new Error(`Scan failed: ${response.statusText}`);
      }
      
      return await response.json();
    },
    onSuccess: (data: ScanResult) => {
      setScanResult(data);
    },
  });

  const handleScan = () => {
    if (!url.trim()) return;
    
    // Add protocol if missing
    const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
    scanMutation.mutate(formattedUrl);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'destructive';
      case 'serious': return 'destructive';
      case 'moderate': return 'default';
      case 'minor': return 'secondary';
      default: return 'outline';
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'critical':
      case 'serious':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            WCAG 2.1 vs 2.2 Compliance Scanner
          </h1>
          <p className="text-muted-foreground text-lg">
            Compare accessibility compliance between WCAG 2.1 and 2.2 standards
          </p>
        </div>

        {/* URL Input */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Website Scanner
            </CardTitle>
            <CardDescription>
              Enter a website URL to scan for accessibility compliance differences between WCAG 2.1 and 2.2
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input
                placeholder="Enter website URL (e.g., https://example.com)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleScan()}
                className="flex-1"
                data-testid="input-url"
              />
              <Button 
                onClick={handleScan} 
                disabled={!url.trim() || scanMutation.isPending}
                data-testid="button-scan"
              >
                {scanMutation.isPending ? "Scanning..." : "Scan Website"}
              </Button>
            </div>
            
            {scanMutation.isPending && (
              <div className="mt-4">
                <Progress className="mb-2" />
                <p className="text-sm text-muted-foreground">
                  Running accessibility scans... This may take a few moments.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error Display */}
        {scanMutation.error && (
          <Alert className="mb-8" variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {scanMutation.error instanceof Error 
                ? scanMutation.error.message 
                : "Failed to scan website. Please check the URL and try again."}
            </AlertDescription>
          </Alert>
        )}

        {/* Results */}
        {scanResult && (
          <div className="space-y-6">
            {/* Live Scanning Alert */}
            {!scanResult.demoMode && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  <strong>Live Scan:</strong> This is real accessibility data from the actual website, scanned with axe-core accessibility engine.
                </AlertDescription>
              </Alert>
            )}
            
            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Scan Summary</CardTitle>
                <CardDescription>
                  Scanned: {scanResult.scannedUrl} at {new Date(scanResult.scanTimestamp).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600" data-testid="text-wcag21-count">
                      {scanResult.wcag21.violations.length}
                    </div>
                    <div className="text-sm text-blue-700">WCAG 2.1 Violation Types</div>
                    <div className="text-xs text-muted-foreground">
                      {scanResult.wcag21.violations.reduce((sum, v) => sum + v.nodes.length, 0)} affected elements
                    </div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600" data-testid="text-wcag22-count">
                      {scanResult.wcag22.violations.length}
                    </div>
                    <div className="text-sm text-orange-700">WCAG 2.2 Violation Types</div>
                    <div className="text-xs text-muted-foreground">
                      {scanResult.wcag22.violations.reduce((sum, v) => sum + v.nodes.length, 0)} affected elements
                    </div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600" data-testid="text-new-issues-count">
                      {scanResult.newIssues.length}
                    </div>
                    <div className="text-sm text-red-700">New in WCAG 2.2</div>
                    <div className="text-xs text-muted-foreground">
                      {scanResult.newIssues.reduce((sum, i) => sum + i.nodes.length, 0)} new elements
                    </div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {scanResult.wcag21.violations.reduce((sum, v) => sum + v.nodes.length, 0)}
                    </div>
                    <div className="text-sm text-purple-700">Total Element Issues</div>
                    <div className="text-xs text-muted-foreground">Individual instances</div>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-medium text-yellow-800 mb-2">📊 WAVE vs Our Tool Analysis</h4>
                  <div className="text-sm text-yellow-800 space-y-2">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="font-medium">WAVE Tool Results:</p>
                        <p>• 49 Errors (individual instances)</p>
                        <p>• 6 Contrast Errors</p>
                        <p>• 41 Alerts (manual review items)</p>
                        <p>• 36 Features & 47 Structural Elements</p>
                        <p>• 209 ARIA elements detected</p>
                      </div>
                      <div>
                        <p className="font-medium">Our Tool Results:</p>
                        <p>• {scanResult.wcag21.violations.length} violation types</p>
                        <p>• {scanResult.wcag21.violations.reduce((sum, v) => sum + v.nodes.length, 0)} total affected elements</p>
                        <p>• Includes incomplete/alert items</p>
                        <p>• WCAG compliance focused</p>
                        <p>• Programmatically verifiable issues</p>
                      </div>
                    </div>
                    <p className="mt-2 font-medium">Different tools, different strengths: WAVE includes more manual review items and heuristic analysis, while our tool focuses on precise WCAG standard compliance.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Side-by-Side Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* WCAG 2.1 Issues */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    WCAG 2.1 Issues ({scanResult.wcag21.violations.length} types)
                  </CardTitle>
                  <CardDescription>
                    {scanResult.wcag21.violations.reduce((sum, v) => sum + v.nodes.length, 0)} total affected elements - all violations listed
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3" data-testid="wcag21-violations">
                    {scanResult.wcag21.violations.length === 0 ? (
                      <div className="text-center py-4">
                        <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                        <p className="text-sm text-green-700">No WCAG 2.1 violations found</p>
                      </div>
                    ) : (
                      scanResult.wcag21.violations.map((violation, index) => (
                        <div key={`wcag21-${violation.id}-${index}`} className="border border-blue-200 rounded p-3 bg-blue-50/50">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-sm">{violation.id}</h4>
                            <Badge variant={getImpactColor(violation.impact) as any} className="text-xs">
                              {violation.impact}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mb-1">{violation.description}</p>
                          <p className="text-xs text-blue-700">{violation.nodes.length} element{violation.nodes.length > 1 ? 's' : ''} affected</p>
                        </div>
                      ))
                    )}

                  </div>
                </CardContent>
              </Card>

              {/* WCAG 2.2 Issues */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    WCAG 2.2 Issues ({scanResult.wcag22.violations.length} types)
                  </CardTitle>
                  <CardDescription>
                    {scanResult.wcag22.violations.reduce((sum, v) => sum + v.nodes.length, 0)} total affected elements - comprehensive analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3" data-testid="wcag22-violations">
                    {scanResult.wcag22.violations.length === 0 ? (
                      <div className="text-center py-4">
                        <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                        <p className="text-sm text-green-700">No WCAG 2.2 violations found</p>
                      </div>
                    ) : (
                      scanResult.wcag22.violations.map((violation, index) => {
                        const isNewIn22 = scanResult.newIssues.some(newIssue => 
                          newIssue.id === violation.id && 
                          newIssue.nodes.some(newNode => 
                            violation.nodes.some(node => 
                              JSON.stringify(node.target) === JSON.stringify(newNode.target)
                            )
                          )
                        );
                        
                        return (
                          <div key={`wcag22-${violation.id}-${index}`} 
                               className={`border rounded p-3 ${isNewIn22 ? 'border-red-200 bg-red-50/50' : 'border-orange-200 bg-orange-50/50'}`}>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium text-sm">{violation.id}</h4>
                              <Badge variant={getImpactColor(violation.impact) as any} className="text-xs">
                                {violation.impact}
                              </Badge>
                              {isNewIn22 && (
                                <Badge variant="destructive" className="text-xs">NEW in 2.2</Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mb-1">{violation.description}</p>
                            <p className="text-xs text-orange-700">{violation.nodes.length} element{violation.nodes.length > 1 ? 's' : ''} affected</p>
                          </div>
                        );
                      })
                    )}

                  </div>
                </CardContent>
              </Card>
            </div>

            {/* New WCAG 2.2 Issues Detailed View */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  New WCAG 2.2 Specific Issues - Detailed Analysis
                </CardTitle>
                <CardDescription>
                  Issues that only appear when testing against WCAG 2.2 standards
                </CardDescription>
              </CardHeader>
              <CardContent>
                {scanResult.newIssues.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <p className="text-lg font-medium text-green-700" data-testid="text-no-new-issues">
                      Great! No new WCAG 2.2-specific issues found.
                    </p>
                    <p className="text-muted-foreground">
                      Your website appears to be compatible with the new WCAG 2.2 requirements.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {scanResult.newIssues.map((issue, index) => (
                      <div key={`${issue.id}-${index}`} className="border border-red-200 rounded-lg p-4 bg-red-50/20" data-testid={`card-new-issue-${index}`}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getImpactIcon(issue.impact)}
                            <h3 className="font-medium">{issue.id}</h3>
                            <Badge variant={getImpactColor(issue.impact) as any}>
                              {issue.impact}
                            </Badge>
                            <Badge variant="destructive" className="text-xs">
                              NEW in WCAG 2.2
                            </Badge>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {issue.nodes.length} element{issue.nodes.length > 1 ? 's' : ''}
                          </span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-2">
                          {issue.description}
                        </p>
                        
                        <p className="text-sm font-medium mb-2">
                          {issue.help}
                        </p>
                        
                        <a 
                          href={issue.helpUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          Learn more about this rule →
                        </a>
                        
                        {issue.nodes.length > 0 && (
                          <div className="mt-3">
                            <Separator className="mb-2" />
                            <p className="text-xs font-medium text-muted-foreground mb-2">
                              Affected Elements ({issue.nodes.length} total):
                            </p>
                            <div className="space-y-2">
                              {issue.nodes.slice(0, 5).map((node, nodeIndex) => (
                                <div key={nodeIndex} className="text-xs bg-red-50 p-3 rounded border border-red-200">
                                  <div className="flex items-start justify-between mb-2">
                                    <code className="text-red-700 font-medium bg-red-100 px-1 rounded">
                                      {node.target.join(', ')}
                                    </code>
                                    {node.elementInfo?.tagName && (
                                      <span className="text-xs bg-gray-100 px-1 rounded text-gray-600">
                                        {node.elementInfo.tagName}
                                      </span>
                                    )}
                                  </div>
                                  
                                  {node.elementInfo?.innerText && (
                                    <p className="text-gray-600 mb-1 italic">
                                      "{node.elementInfo.innerText}"
                                    </p>
                                  )}
                                  
                                  {node.elementInfo?.boundingRect && (
                                    <p className="text-xs text-gray-500 mb-1">
                                      Position: ({node.elementInfo.boundingRect.x}, {node.elementInfo.boundingRect.y}) 
                                      Size: {node.elementInfo.boundingRect.width}×{node.elementInfo.boundingRect.height}px
                                    </p>
                                  )}
                                  
                                  {node.failureSummary && (
                                    <p className="text-red-600 font-medium mt-1 p-2 bg-red-100 rounded">
                                      <strong>Issue:</strong> {node.failureSummary}
                                    </p>
                                  )}
                                  
                                  {node.elementInfo?.attributes && Object.keys(node.elementInfo.attributes).length > 0 && (
                                    <details className="mt-2">
                                      <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                                        View Element Attributes
                                      </summary>
                                      <div className="mt-1 p-2 bg-gray-50 rounded text-xs">
                                        {Object.entries(node.elementInfo.attributes).slice(0, 5).map(([key, value]) => (
                                          <div key={key} className="mb-1">
                                            <span className="font-medium">{key}:</span> {String(value).substring(0, 50)}
                                            {String(value).length > 50 && '...'}
                                          </div>
                                        ))}
                                      </div>
                                    </details>
                                  )}
                                </div>
                              ))}
                              {issue.nodes.length > 5 && (
                                <div className="text-center p-2 bg-gray-50 rounded border">
                                  <p className="text-xs text-muted-foreground">
                                    ... and {issue.nodes.length - 5} more elements with this violation
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Comparison Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Comparison Analysis</CardTitle>
                <CardDescription>
                  Understanding the differences between WCAG 2.1 and 2.2 for your website
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="text-lg font-bold text-blue-600">
                      {scanResult.wcag21.violations.length}
                    </div>
                    <div className="text-xs text-muted-foreground">WCAG 2.1 Violation Types</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="text-lg font-bold text-orange-600">
                      {scanResult.wcag22.violations.length}
                    </div>
                    <div className="text-xs text-muted-foreground">WCAG 2.2 Violation Types</div>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="text-lg font-bold text-red-600">
                      {scanResult.newIssues.length}
                    </div>
                    <div className="text-xs text-muted-foreground">New in WCAG 2.2</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="text-lg font-bold text-purple-600">
                      {scanResult.wcag22.violations.reduce((total: number, v: any) => total + v.nodes.length, 0)}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Affected Elements</div>
                  </div>
                </div>
                
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>
                    <strong>WCAG 2.2</strong> introduces 9 new success criteria focusing on mobile accessibility, 
                    cognitive and learning disabilities, low vision accessibility, and motor disabilities.
                  </p>
                  <p>
                    This comparison shows exactly which new issues your website has when evaluated against 
                    the updated WCAG 2.2 standards, helping you prioritize accessibility improvements.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}