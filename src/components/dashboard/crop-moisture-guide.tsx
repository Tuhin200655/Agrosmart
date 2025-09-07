"use client";

import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Droplets } from "lucide-react";

const cropData = {
  vegetables: [
    { name: "Tomatoes", moisture: "60-70%" },
    { name: "Lettuce", moisture: "50-60%" },
    { name: "Carrots", moisture: "55-65%" },
    { name: "Peppers", moisture: "50-60%" },
  ],
  fruits: [
    { name: "Strawberries", moisture: "65-75%" },
    { name: "Watermelons", moisture: "70-80%" },
    { name: "Grapes", moisture: "50-60%" },
    { name: "Apples", moisture: "60-70%" },
  ],
  grains: [
    { name: "Corn", moisture: "65-75%" },
    { name: "Wheat", moisture: "45-55%" },
    { name: "Rice", moisture: "75-85%" },
    { name: "Soybeans", moisture: "50-60%" },
  ],
};

const CropList = ({ crops }: { crops: { name: string; moisture: string }[] }) => (
  <div className="space-y-4">
    {crops.map((crop, index) => (
      <React.Fragment key={crop.name}>
        <div className="flex items-center justify-between">
          <p className="font-medium">{crop.name}</p>
          <p className="text-sm text-primary font-semibold">{crop.moisture}</p>
        </div>
        {index < crops.length - 1 && <Separator />}
      </React.Fragment>
    ))}
  </div>
);

export function CropMoistureGuide() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Droplets className="h-5 w-5 text-muted-foreground" />
          Crop Moisture Guide
        </CardTitle>
        <CardDescription>
          Recommended soil moisture levels for optimal crop growth.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="vegetables">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="vegetables">Vegetables</TabsTrigger>
            <TabsTrigger value="fruits">Fruits</TabsTrigger>
            <TabsTrigger value="grains">Grains</TabsTrigger>
          </TabsList>
          <TabsContent value="vegetables" className="mt-4">
            <CropList crops={cropData.vegetables} />
          </TabsContent>
          <TabsContent value="fruits" className="mt-4">
            <CropList crops={cropData.fruits} />
          </TabsContent>
          <TabsContent value="grains" className="mt-4">
            <CropList crops={cropData.grains} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
