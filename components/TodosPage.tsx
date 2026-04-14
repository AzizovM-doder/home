"use client";

import { useState } from "react";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react"; 
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

const API = "https://to-dos-api.softclub.tj";

const TodosPage = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
 

  const { data, isLoading, error } = useQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      const res = await axios.get(`${API}/api/to-dos`);
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`${API}/api/to-dos?id=${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const checkMutation = useMutation({
    mutationFn: (id: string) => axios.put(`${API}/completed?id=${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const addMutation = useMutation({
    mutationFn: (formData: FormData) =>
      axios.post(`${API}/api/to-dos`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setIsModalOpen(false);  
    },
  });
 
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData();
    
    formData.append("name", (form.elements.namedItem("name") as HTMLInputElement).value);
    formData.append("description", (form.elements.namedItem("desc") as HTMLInputElement).value);
    
    const files = (form.elements.namedItem("image") as HTMLInputElement).files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        formData.append("images", files[i]);
      }
    }
    
    addMutation.mutate(formData);
  }; 

  if (isLoading) return <div className="flex justify-center p-10">Loading...</div>;
  if (error) return <div className="text-red-500 p-10">Error: {error.message}</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">My To-Dos</h1> 
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Add New Task
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add a new To-Do</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Task Name</Label>
                <Input id="name" name="name" placeholder="e.g. Buy groceries" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Input id="desc" name="desc" placeholder="Details about the task..." required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="image">Images</Label>
                <Input id="image" name="image" type="file" multiple accept="image/*" />
              </div>
              <Button type="submit" className="w-full" disabled={addMutation.isPending}>
                {addMutation.isPending ? "Adding..." : "Save Task"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div> 
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.data?.map((todo: any) => (
          <Card 
            key={todo.id} 
            className={`flex flex-col transition-colors ${
              todo.isCompleted ? "bg-green-50 border-green-200 dark:bg-green-950/20" : ""
            }`}
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className={`text-xl ${todo.isCompleted ? "line-through text-muted-foreground" : ""}`}>
                  {todo.name}
                </CardTitle>
                <Checkbox
                  checked={todo.isCompleted}
                  onCheckedChange={() => checkMutation.mutate(todo.id)}
                  disabled={checkMutation.isPending}
                />
              </div>
              <CardDescription>{todo.description}</CardDescription>
            </CardHeader>
            
            <CardContent className="flex-grow">
              {todo.images && todo.images.length > 0 && (
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto mt-2 rounded-md">
                  {todo.images.map((img: any) => (
                    <img
                      key={img.id}
                      src={`${API}/images/${img.imageName}`}
                      alt={img.imageName}
                      className="w-full h-24 object-cover rounded-md border"
                    />
                  ))}
                </div>
              )}
            </CardContent>

            <CardFooter>
              <Button 
                variant="destructive" 
                size="sm" 
                className="w-full"
                onClick={() => deleteMutation.mutate(todo.id)}
                disabled={deleteMutation.isPending}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </Button>
            </CardFooter>
          </Card>
        ))}
        {data?.data?.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-10">
            No tasks found. Create one to get started!
          </div>
        )}
      </div>
    </div>
  );
};

export default TodosPage;