"use client";

import { PageHeader } from "@lean/ui/components/layout/page-header";
import { WorkspacePageHeader } from "@/components/workspace-layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@lean/ui/primitives/accordion";
import { Alert, AlertDescription, AlertTitle } from "@lean/ui/primitives/alert";
import { Avatar, AvatarFallback } from "@lean/ui/primitives/avatar";
import { Badge } from "@lean/ui/primitives/badge";
import { Button } from "@lean/ui/primitives/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@lean/ui/primitives/card";
import { Checkbox } from "@lean/ui/primitives/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@lean/ui/primitives/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@lean/ui/primitives/dropdown-menu";
import { Input } from "@lean/ui/primitives/input";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { Progress } from "@lean/ui/primitives/progress";
import { RadioGroup, RadioGroupItem } from "@lean/ui/primitives/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@lean/ui/primitives/select";
import { Skeleton } from "@lean/ui/primitives/skeleton";
import { Slider } from "@lean/ui/primitives/slider";
import { Switch } from "@lean/ui/primitives/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@lean/ui/primitives/tabs";
import { Textarea } from "@lean/ui/primitives/textarea";
import { toast } from "@lean/ui/lib/toast";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

function Buttons() {
  return (
    <div className="flex flex-wrap gap-2">
      {(["default", "secondary", "outline", "ghost", "destructive", "link"] as const).map((v) => (
        <Button key={v} variant={v}>
          {v}
        </Button>
      ))}
      <Button disabled>disabled</Button>
    </div>
  );
}

function FormBits() {
  return (
    <div className="grid max-w-md gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="sc-input">Input</Label>
        <Input id="sc-input" placeholder="Type something…" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="sc-ta">Textarea</Label>
        <Textarea id="sc-ta" placeholder="Longer text…" rows={3} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-1.5">
          <Label>Native select</Label>
          <NativeSelect aria-label="native">
            <option>One</option>
            <option>Two</option>
          </NativeSelect>
        </div>
        <div className="grid gap-1.5">
          <Label>Select</Label>
          <Select>
            <SelectTrigger aria-label="radix select">
              <SelectValue placeholder="Pick…" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a">Alpha</SelectItem>
              <SelectItem value="b">Beta</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox defaultChecked /> Checkbox
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Switch defaultChecked /> Switch
        </label>
        <RadioGroup defaultValue="a" className="flex gap-3">
          <label className="flex items-center gap-1.5 text-sm">
            <RadioGroupItem value="a" /> A
          </label>
          <label className="flex items-center gap-1.5 text-sm">
            <RadioGroupItem value="b" /> B
          </label>
        </RadioGroup>
      </div>
      <Slider defaultValue={[40]} max={100} aria-label="volume" />
      <Progress value={40} />
    </div>
  );
}

function Overlays() {
  return (
    <div className="flex flex-wrap gap-2">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">Open dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dialog</DialogTitle>
            <DialogDescription>Modal surface from the kit.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Dropdown</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>First</DropdownMenuItem>
          <DropdownMenuItem>Second</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="outline" onClick={() => toast.success("Toast from sonner")}>
        Toast
      </Button>
    </div>
  );
}

function DisclosureAndFeedback() {
  return (
    <>
      <Section title="Disclosure and tabs">
        <div className="grid gap-4 md:grid-cols-2">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="one">
              <AccordionTrigger>Accordion item</AccordionTrigger>
              <AccordionContent>Collapsible content from the kit.</AccordionContent>
            </AccordionItem>
          </Accordion>
          <Tabs defaultValue="one">
            <TabsList>
              <TabsTrigger value="one">One</TabsTrigger>
              <TabsTrigger value="two">Two</TabsTrigger>
            </TabsList>
            <TabsContent value="one" className="text-sm text-muted-foreground">
              First tab panel.
            </TabsContent>
            <TabsContent value="two" className="text-sm text-muted-foreground">
              Second tab panel.
            </TabsContent>
          </Tabs>
        </div>
      </Section>
      <Section title="Feedback">
        <div className="grid gap-4 md:grid-cols-2">
          <Alert>
            <AlertTitle>Alert</AlertTitle>
            <AlertDescription>Inline callout for states worth attention.</AlertDescription>
          </Alert>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Card</CardTitle>
              <CardDescription>With avatar and skeleton.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>SC</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 gap-1.5">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </CardContent>
          </Card>
        </div>
      </Section>
    </>
  );
}

export function ShowcaseScreen() {
  return (
    <div className="space-y-8">
      <WorkspacePageHeader>
        <PageHeader
          title="Component showcase"
          description="Everything below comes from @lean/ui — the registry-generated kit plus composites."
        />
      </WorkspacePageHeader>
      <Section title="Buttons and badges">
        <Buttons />
        <div className="flex gap-2">
          <Badge>default</Badge>
          <Badge variant="secondary">secondary</Badge>
          <Badge variant="outline">outline</Badge>
          <Badge variant="destructive">destructive</Badge>
        </div>
      </Section>
      <Section title="Form controls">
        <FormBits />
      </Section>
      <Section title="Overlays">
        <Overlays />
      </Section>
      <DisclosureAndFeedback />
    </div>
  );
}
